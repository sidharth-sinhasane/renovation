#!/usr/bin/env bash
# Builds the app and puts it on AWS Lambda. Run it again after every change.
set -euo pipefail

NAME=renovation
export AWS_REGION=ap-southeast-1 AWS_PAGER=""

account=$(aws sts get-caller-identity --query Account --output text)
registry=$account.dkr.ecr.$AWS_REGION.amazonaws.com
image=$registry/$NAME:$(date +%s)

# The app's settings, from .env
settings=$(uv run python - <<'PY'
import json
from dotenv import dotenv_values

names = ["OPENAI_API_KEY", "DATABASE_URL", "STORAGE_ENDPOINT", "STORAGE_REGION", "STORAGE_KEY_ID", "STORAGE_SECRET_KEY", "STORAGE_BUCKET", "PHOTO_ACCOUNTS"]
env = dotenv_values(".env")
if missing := [name for name in names if not env.get(name)]:
    raise SystemExit(f"Missing in .env: {', '.join(missing)}")
print(json.dumps({"Variables": {name: env[name] for name in names}}))
PY
)

echo "Building and uploading the container"
aws ecr describe-repositories --repository-names $NAME >/dev/null 2>&1 || aws ecr create-repository --repository-name $NAME >/dev/null
docker build --platform linux/amd64 --provenance=false -t "$image" .
# The login goes straight to Docker, so nothing is saved on this computer
login=$(printf 'AWS:%s' "$(aws ecr get-login-password)" | base64 | tr -d '\n')
DOCKER_AUTH_CONFIG="{\"auths\":{\"$registry\":{\"auth\":\"$login\"}}}" docker push "$image"

role=arn:aws:iam::$account:role/$NAME
if ! aws iam get-role --role-name $NAME >/dev/null 2>&1; then
  aws iam create-role --role-name $NAME --assume-role-policy-document \
    '{"Version":"2012-10-17","Statement":[{"Effect":"Allow","Principal":{"Service":"lambda.amazonaws.com"},"Action":"sts:AssumeRole"}]}' >/dev/null
  sleep 10 # AWS needs a moment before a new role can be used
fi
aws iam attach-role-policy --role-name $NAME --policy-arn arn:aws:iam::aws:policy/service-role/AWSLambdaBasicExecutionRole

if aws lambda get-function --function-name $NAME >/dev/null 2>&1; then
  echo "Updating the function"
  aws lambda update-function-code --function-name $NAME --image-uri "$image" >/dev/null
  aws lambda wait function-updated-v2 --function-name $NAME
  aws lambda update-function-configuration --function-name $NAME --environment file:///dev/stdin <<<"$settings" >/dev/null
  aws lambda wait function-updated-v2 --function-name $NAME
else
  echo "Creating the function"
  aws lambda create-function --function-name $NAME --package-type Image --code "ImageUri=$image" --role "$role" \
    --memory-size 1024 --timeout 120 --environment file:///dev/stdin <<<"$settings" >/dev/null
  aws lambda wait function-active-v2 --function-name $NAME
fi

if ! aws lambda get-function-url-config --function-name $NAME >/dev/null 2>&1; then
  echo "Making it public"
  aws lambda add-permission --function-name $NAME --statement-id url --principal "*" \
    --action lambda:InvokeFunctionUrl --function-url-auth-type NONE >/dev/null
  aws lambda add-permission --function-name $NAME --statement-id invoke --principal "*" \
    --action lambda:InvokeFunction --invoked-via-function-url >/dev/null
  aws lambda create-function-url-config --function-name $NAME --auth-type NONE >/dev/null
fi

echo "Live at $(aws lambda get-function-url-config --function-name $NAME --query FunctionUrl --output text)"
