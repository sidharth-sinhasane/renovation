"""Saved projects. Each one is a photo and a design, and only its owner can open it."""

import logging
from datetime import datetime, timedelta
from typing import Annotated
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, UploadFile
from openai import OpenAIError
from pydantic import BaseModel, Field
from sqlmodel import select

from app.auth import CurrentUser, account
from app.db import Db, Project, now
from app.design import Design
from app.detect import detect_house
from app.estimate import Estimate, estimate_cost
from app.limits import limit
from app.photo import BadPhoto, clean_photo
from app.storage import delete_photo, photo_link, save_photo

DAY = timedelta(days=1)
router = APIRouter(prefix="/api/projects")


class ProjectCard(BaseModel):
    """A project in the list."""

    id: UUID
    name: str
    photo: str
    updatedAt: datetime
    total: int


class OpenProject(BaseModel):
    """A project with everything the editor needs."""

    id: UUID
    name: str
    photo: str
    design: Design
    estimate: Estimate


class ProjectChanges(BaseModel):
    name: str = Field(max_length=100)
    design: Design


def own_project(id: UUID, user: CurrentUser, db: Db) -> Project:
    project = db.get(Project, id)
    if not project or project.user_id != user.id:
        raise HTTPException(404, "That project does not exist.")
    return project


OwnProject = Annotated[Project, Depends(own_project)]


@router.get("")
def list_projects(user: CurrentUser, db: Db) -> list[ProjectCard]:
    projects = db.exec(select(Project).where(Project.user_id == user.id).order_by(Project.updated_at.desc()))
    return [
        ProjectCard(
            id=project.id,
            name=project.name,
            photo=photo_link(project.photo_key),
            updatedAt=project.updated_at,
            total=estimate_cost(Design(**project.design)).grandTotal,
        )
        for project in projects
    ]


@router.post("", status_code=201)
def create_project(photo: UploadFile, user: CurrentUser, db: Db) -> OpenProject:
    """Takes a photo of a house, finds its parts and saves them as a new project."""
    if not account(user).canAddPhotos:
        raise HTTPException(403, "This account cannot add photos.")
    try:
        cleaned = clean_photo(photo.file.read())
        limit(db, f"photos {user.id}", 50, DAY, "This account can add 50 photos a day. Please come back tomorrow.")
        house = detect_house(cleaned)
    except BadPhoto as problem:
        raise HTTPException(400, str(problem))
    except OpenAIError:
        logging.exception("Detection failed")
        raise HTTPException(503, "Reading the photo failed. Please try again in a minute.")

    project = Project(
        user_id=user.id,
        name="My house",
        photo_key=save_photo(cleaned),
        design=Design(house=house).model_dump(),
    )
    db.add(project)
    db.commit()
    return open_project(project)


@router.get("/{id}")
def open_project(project: OwnProject) -> OpenProject:
    design = Design(**project.design)
    return OpenProject(
        id=project.id,
        name=project.name,
        photo=photo_link(project.photo_key),
        design=design,
        estimate=estimate_cost(design),
    )


@router.put("/{id}")
def save_project(changes: ProjectChanges, project: OwnProject, db: Db) -> Estimate:
    """Saves the project and returns its new sizes and costs."""
    try:
        estimate = estimate_cost(changes.design)
    except ValueError as error:
        raise HTTPException(400, str(error))
    project.name = changes.name
    project.design = changes.design.model_dump()
    project.updated_at = now()
    db.commit()
    return estimate


@router.post("/{id}/copy", status_code=201)
def copy_project(project: OwnProject, db: Db) -> None:
    """Makes a copy, so the user can try another design for the same house."""
    db.add(
        Project(
            user_id=project.user_id,
            name=f"{project.name[:93]} (copy)",
            photo_key=project.photo_key,
            design=project.design,
        )
    )
    db.commit()


@router.delete("/{id}", status_code=204)
def delete_project(project: OwnProject, db: Db) -> None:
    key = project.photo_key
    db.delete(project)
    db.commit()
    if not db.exec(select(Project.id).where(Project.photo_key == key)).first():  # a copy may still use the photo
        delete_photo(key)
