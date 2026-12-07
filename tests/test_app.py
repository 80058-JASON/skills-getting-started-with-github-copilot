"""Backend tests for the Mergington High School Activities API.

Tests follow the Arrange-Act-Assert (AAA) pattern.
"""

import os
import sys

sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "src"))

from fastapi.testclient import TestClient

from app import app, activities

client = TestClient(app)


def test_get_activities():
    # Arrange
    # (no setup needed - the endpoint returns all activities)

    # Act
    response = client.get("/activities")

    # Assert
    assert response.status_code == 200
    data = response.json()
    assert isinstance(data, dict)
    assert "Chess Club" in data
    assert len(data) >= 4


def test_signup_for_activity():
    # Arrange
    activity_name = "Chess Club"
    email = "newstudent1@mergington.edu"
    assert email not in activities[activity_name]["participants"]

    # Act
    response = client.post(f"/activities/{activity_name}/signup", params={"email": email})

    # Assert
    assert response.status_code == 200
    assert email in activities[activity_name]["participants"]


def test_signup_duplicate_participant():
    # Arrange
    activity_name = "Programming Class"
    email = "dupstudent@mergington.edu"
    if email not in activities[activity_name]["participants"]:
        client.post(f"/activities/{activity_name}/signup", params={"email": email})

    # Act
    response = client.post(f"/activities/{activity_name}/signup", params={"email": email})

    # Assert
    assert response.status_code == 400


def test_signup_activity_not_found():
    # Arrange
    activity_name = "Nonexistent Club"
    email = "someone@mergington.edu"

    # Act
    response = client.post(f"/activities/{activity_name}/signup", params={"email": email})

    # Assert
    assert response.status_code == 404


def test_unregister_participant():
    # Arrange
    activity_name = "Gym Class"
    email = "leavingstudent@mergington.edu"
    if email not in activities[activity_name]["participants"]:
        client.post(f"/activities/{activity_name}/signup", params={"email": email})
    assert email in activities[activity_name]["participants"]

    # Act
    response = client.delete(f"/activities/{activity_name}/participants", params={"email": email})

    # Assert
    assert response.status_code == 200
    assert email not in activities[activity_name]["participants"]


def test_unregister_participant_not_found():
    # Arrange
    activity_name = "Gym Class"
    email = "notenrolled@mergington.edu"
    assert email not in activities[activity_name]["participants"]

    # Act
    response = client.delete(f"/activities/{activity_name}/participants", params={"email": email})

    # Assert
    assert response.status_code == 404
