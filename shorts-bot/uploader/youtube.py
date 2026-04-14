"""
YouTube Data API v3를 사용해 영상을 자동 업로드합니다.
OAuth 2.0 인증 방식 사용 (credentials.json 필요)
"""

import os
import pickle
from pathlib import Path
from google.auth.transport.requests import Request
from google_auth_oauthlib.flow import InstalledAppFlow
from googleapiclient.discovery import build
from googleapiclient.http import MediaFileUpload
from config import YOUTUBE_CREDENTIALS_PATH, YOUTUBE_TOKEN_PATH

SCOPES = ["https://www.googleapis.com/auth/youtube.upload"]


def get_authenticated_service():
    """YouTube API 인증 서비스를 반환합니다."""
    creds = None

    # 저장된 토큰이 있으면 재사용
    if os.path.exists(YOUTUBE_TOKEN_PATH):
        with open(YOUTUBE_TOKEN_PATH, "rb") as token:
            creds = pickle.load(token)

    # 토큰이 없거나 만료된 경우 재인증
    if not creds or not creds.valid:
        if creds and creds.expired and creds.refresh_token:
            creds.refresh(Request())
        else:
            flow = InstalledAppFlow.from_client_secrets_file(
                YOUTUBE_CREDENTIALS_PATH, SCOPES
            )
            creds = flow.run_local_server(port=0)

        with open(YOUTUBE_TOKEN_PATH, "wb") as token:
            pickle.dump(creds, token)

    return build("youtube", "v3", credentials=creds)


def upload_video(video_path: str, title: str, description: str, tags: list) -> str:
    """
    유튜브 숏폼으로 영상을 업로드합니다.

    Args:
        video_path: 업로드할 영상 파일 경로
        title: 영상 제목
        description: 영상 설명
        tags: 태그 리스트

    Returns:
        업로드된 영상의 YouTube URL
    """
    youtube = get_authenticated_service()

    # 숏폼 해시태그 자동 추가
    shorts_tags = tags + ["Shorts", "알뜰건잡", "건축", "건축상식"]
    shorts_description = f"{description}\n\n#알뜰건잡 #건축 #Shorts"

    body = {
        "snippet": {
            "title": title,
            "description": shorts_description,
            "tags": shorts_tags,
            "categoryId": "27",  # Education 카테고리
            "defaultLanguage": "ko",
        },
        "status": {
            "privacyStatus": "public",
            "selfDeclaredMadeForKids": False,
        },
    }

    media = MediaFileUpload(
        video_path,
        mimetype="video/mp4",
        resumable=True,
        chunksize=1024 * 1024 * 5,  # 5MB 청크
    )

    print(f"[업로드] YouTube 업로드 시작: {title}")
    request = youtube.videos().insert(
        part="snippet,status",
        body=body,
        media_body=media,
    )

    response = None
    while response is None:
        status, response = request.next_chunk()
        if status:
            progress = int(status.progress() * 100)
            print(f"[업로드] 진행률: {progress}%")

    video_id = response["id"]
    url = f"https://www.youtube.com/shorts/{video_id}"
    print(f"[업로드] 완료! → {url}")
    return url
