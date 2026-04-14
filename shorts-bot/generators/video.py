"""
이미지 + 음성 + 자막을 합성해 유튜브 숏폼 영상을 생성합니다.
해상도: 1080x1920 (9:16 세로)
"""

import subprocess
import os
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
from config import OUTPUT_DIR, FONT_PATH, VIDEO_WIDTH, VIDEO_HEIGHT


def add_subtitle_to_image(image_path: str, subtitle: str, output_path: str):
    """이미지에 자막 텍스트를 합성합니다 (RyuYFilms 스타일)."""
    img = Image.open(image_path).convert("RGBA")
    img = img.resize((VIDEO_WIDTH, VIDEO_HEIGHT), Image.LANCZOS)

    draw = ImageDraw.Draw(img)

    # 자막 폰트 설정
    try:
        font = ImageFont.truetype(FONT_PATH, size=72)
    except Exception:
        font = ImageFont.load_default()

    # 텍스트 크기 측정
    bbox = draw.textbbox((0, 0), subtitle, font=font)
    text_w = bbox[2] - bbox[0]
    text_h = bbox[3] - bbox[1]

    # 하단 중앙 배치 (화면 하단 15% 지점)
    x = (VIDEO_WIDTH - text_w) // 2
    y = VIDEO_HEIGHT - int(VIDEO_HEIGHT * 0.15) - text_h

    # 텍스트 테두리 (가독성 향상)
    outline_range = 4
    for dx in range(-outline_range, outline_range + 1):
        for dy in range(-outline_range, outline_range + 1):
            if dx != 0 or dy != 0:
                draw.text((x + dx, y + dy), subtitle, font=font, fill=(0, 0, 0, 255))

    # 흰색 자막 텍스트
    draw.text((x, y), subtitle, font=font, fill=(255, 255, 255, 255))

    # 채널 워터마크
    try:
        wm_font = ImageFont.truetype(FONT_PATH, size=36)
    except Exception:
        wm_font = ImageFont.load_default()
    draw.text((40, 60), "알뜰건잡", font=wm_font, fill=(255, 255, 255, 180))

    img = img.convert("RGB")
    img.save(output_path, "PNG")


def compose_video(scenes: list, image_paths: list, audio_results: list, job_id: str) -> str:
    """
    장면별 이미지+음성을 합쳐 최종 영상을 생성합니다.

    Args:
        scenes: 스크립트 장면 리스트
        image_paths: 장면별 이미지 경로 리스트
        audio_results: [(audio_path, duration), ...] 리스트
        job_id: 작업 ID

    Returns:
        최종 영상 파일 경로
    """
    job_dir = Path(OUTPUT_DIR) / job_id
    subtitle_dir = job_dir / "subtitled"
    subtitle_dir.mkdir(parents=True, exist_ok=True)

    scene_clips = []

    # 장면별 자막 합성 이미지 생성
    for i, (scene, img_path, (audio_path, duration)) in enumerate(
        zip(scenes, image_paths, audio_results)
    ):
        subtitled_path = str(subtitle_dir / f"scene_{i:02d}.png")
        add_subtitle_to_image(img_path, scene["subtitle"], subtitled_path)

        scene_clip_path = str(job_dir / f"clip_{i:02d}.mp4")

        # FFmpeg로 이미지 + 음성 → 영상 클립 생성
        cmd = [
            "ffmpeg", "-y",
            "-loop", "1",
            "-i", subtitled_path,
            "-i", audio_path,
            "-c:v", "libx264",
            "-tune", "stillimage",
            "-c:a", "aac",
            "-b:a", "192k",
            "-pix_fmt", "yuv420p",
            "-t", str(duration + 0.3),  # 음성 끝에 0.3초 여유
            "-vf", f"scale={VIDEO_WIDTH}:{VIDEO_HEIGHT}:force_original_aspect_ratio=decrease,"
                   f"pad={VIDEO_WIDTH}:{VIDEO_HEIGHT}:(ow-iw)/2:(oh-ih)/2:black,"
                   "zoompan=z='min(zoom+0.0008,1.05)':d=1:s={}x{}".format(VIDEO_WIDTH, VIDEO_HEIGHT),
            scene_clip_path,
        ]
        subprocess.run(cmd, check=True, capture_output=True)
        scene_clips.append(scene_clip_path)
        print(f"[영상] 장면 {i+1} 클립 생성 완료")

    # 모든 클립 이어붙이기
    concat_list_path = str(job_dir / "concat_list.txt")
    with open(concat_list_path, "w") as f:
        for clip_path in scene_clips:
            f.write(f"file '{clip_path}'\n")

    final_path = str(job_dir / "final.mp4")
    concat_cmd = [
        "ffmpeg", "-y",
        "-f", "concat",
        "-safe", "0",
        "-i", concat_list_path,
        "-c", "copy",
        final_path,
    ]
    subprocess.run(concat_cmd, check=True, capture_output=True)

    print(f"[영상] 최종 영상 생성 완료 → {final_path}")
    return final_path
