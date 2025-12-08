#!/usr/bin/env python3
"""
Movie Organizer Tool

Scans a source folder containing mixed video files and screencaps ZIPs.
Matches MovieName.mp4 with MovieName_screencaps.zip
Creates organized folder structure in F:/Movies/MovieName/
Moves files into it.
Does NOT overwrite unless confirmed.
Skips already organized folders.
"""

import os
import shutil
from pathlib import Path
from typing import Dict, List, Tuple, Optional

# Configuration
MOVIE_ROOT = os.getenv('MOVIE_ROOT', 'F:/Movies/')
SOURCE_FOLDER = os.getenv('SOURCE_FOLDER', '')
SKIP_EXISTING = True  # Set to False to process existing folders


def get_video_files(source_folder: str) -> Dict[str, Path]:
    """Scan for video files and return a dict mapping movie name to file path."""
    video_extensions = {'.mp4', '.mkv', '.avi', '.mov', '.wmv', '.flv', '.webm'}
    videos = {}
    
    for file_path in Path(source_folder).rglob('*'):
        if file_path.is_file() and file_path.suffix.lower() in video_extensions:
            # Extract movie name (filename without extension)
            movie_name = file_path.stem
            videos[movie_name] = file_path
    
    return videos


def get_screencap_zips(source_folder: str) -> Dict[str, Path]:
    """Scan for screencap ZIP files and return a dict mapping movie name to ZIP path."""
    zips = {}
    
    for file_path in Path(source_folder).rglob('*'):
        if file_path.is_file() and file_path.suffix.lower() == '.zip':
            filename = file_path.stem.lower()
            # Check if it's a screencaps zip (common patterns: _screencaps, _screenshots, _caps)
            if any(pattern in filename for pattern in ['_screencaps', '_screenshots', '_caps', '_sc']):
                # Extract movie name (remove screencap suffix)
                movie_name = filename
                for pattern in ['_screencaps', '_screenshots', '_caps', '_sc']:
                    if movie_name.endswith(pattern):
                        movie_name = movie_name[:-len(pattern)]
                        break
                zips[movie_name] = file_path
    
    return zips


def sanitize_folder_name(name: str) -> str:
    """Sanitize movie name for use as folder name."""
    # Replace invalid characters with underscores
    invalid_chars = '<>:"/\\|?*'
    for char in invalid_chars:
        name = name.replace(char, '_')
    # Remove leading/trailing spaces and dots
    name = name.strip(' .')
    return name


def organize_movie(
    movie_name: str,
    video_path: Optional[Path],
    zip_path: Optional[Path],
    movie_root: str,
    overwrite: bool = False
) -> Tuple[bool, str]:
    """
    Organize a single movie into its folder.
    Returns (success, message)
    """
    sanitized_name = sanitize_folder_name(movie_name)
    movie_folder = Path(movie_root) / sanitized_name
    
    # Check if folder already exists
    if movie_folder.exists() and not overwrite:
        return (False, f"Folder already exists: {movie_folder}")
    
    # Create movie folder
    movie_folder.mkdir(parents=True, exist_ok=True)
    
    moved_files = []
    
    # Move video file
    if video_path and video_path.exists():
        video_dest = movie_folder / f"video{video_path.suffix}"
        if video_dest.exists() and not overwrite:
            return (False, f"Video file already exists: {video_dest}")
        shutil.move(str(video_path), str(video_dest))
        moved_files.append(f"Video: {video_dest.name}")
    
    # Move screencaps ZIP
    if zip_path and zip_path.exists():
        zip_dest = movie_folder / "screencaps.zip"
        if zip_dest.exists() and not overwrite:
            return (False, f"ZIP file already exists: {zip_dest}")
        shutil.move(str(zip_path), str(zip_dest))
        moved_files.append(f"ZIP: {zip_dest.name}")
    
    return (True, f"Organized: {movie_folder} - {', '.join(moved_files)}")


def main():
    """Main function to organize movies."""
    if not SOURCE_FOLDER:
        print("ERROR: SOURCE_FOLDER environment variable not set.")
        print("Please set SOURCE_FOLDER to the path containing your video files.")
        print("Example: set SOURCE_FOLDER=C:\\Users\\YourName\\Downloads")
        return
    
    source_path = Path(SOURCE_FOLDER)
    if not source_path.exists():
        print(f"ERROR: Source folder does not exist: {SOURCE_FOLDER}")
        return
    
    movie_root_path = Path(MOVIE_ROOT)
    if not movie_root_path.exists():
        print(f"Creating movie root directory: {MOVIE_ROOT}")
        movie_root_path.mkdir(parents=True, exist_ok=True)
    
    print(f"Scanning source folder: {SOURCE_FOLDER}")
    print(f"Target movie root: {MOVIE_ROOT}")
    print("-" * 60)
    
    # Get all videos and ZIPs
    videos = get_video_files(SOURCE_FOLDER)
    zips = get_screencap_zips(SOURCE_FOLDER)
    
    print(f"Found {len(videos)} video files")
    print(f"Found {len(zips)} screencap ZIP files")
    print("-" * 60)
    
    # Match videos with ZIPs (case-insensitive)
    matched = {}
    unmatched_videos = []
    unmatched_zips = list(zips.keys())
    
    for video_name, video_path in videos.items():
        video_name_lower = video_name.lower()
        zip_path = None
        
        # Try exact match
        if video_name_lower in zips:
            zip_path = zips[video_name_lower]
            if video_name_lower in unmatched_zips:
                unmatched_zips.remove(video_name_lower)
        else:
            # Try partial matches
            for zip_name, zip_file in zips.items():
                if zip_name in video_name_lower or video_name_lower in zip_name:
                    zip_path = zip_file
                    if zip_name in unmatched_zips:
                        unmatched_zips.remove(zip_name)
                    break
        
        matched[video_name] = (video_path, zip_path)
        if not zip_path:
            unmatched_videos.append(video_name)
    
    print(f"\nMatched {len(matched)} movies")
    if unmatched_videos:
        print(f"Unmatched videos: {len(unmatched_videos)}")
    if unmatched_zips:
        print(f"Unmatched ZIPs: {len(unmatched_zips)}")
    
    # Ask for confirmation
    print("\n" + "=" * 60)
    print("Ready to organize movies:")
    for movie_name, (video_path, zip_path) in list(matched.items())[:10]:
        print(f"  - {movie_name}")
        if video_path:
            print(f"    Video: {video_path.name}")
        if zip_path:
            print(f"    ZIP: {zip_path.name}")
    if len(matched) > 10:
        print(f"  ... and {len(matched) - 10} more")
    print("=" * 60)
    
    response = input("\nProceed with organization? (yes/no): ").strip().lower()
    if response not in ['yes', 'y']:
        print("Cancelled.")
        return
    
    # Organize movies
    print("\nOrganizing movies...")
    print("-" * 60)
    
    success_count = 0
    skip_count = 0
    error_count = 0
    
    for movie_name, (video_path, zip_path) in matched.items():
        movie_folder = Path(MOVIE_ROOT) / sanitize_folder_name(movie_name)
        
        # Check if should skip existing
        if SKIP_EXISTING and movie_folder.exists():
            print(f"⏭️  Skipping (exists): {movie_name}")
            skip_count += 1
            continue
        
        success, message = organize_movie(
            movie_name,
            video_path,
            zip_path,
            MOVIE_ROOT,
            overwrite=False
        )
        
        if success:
            print(f"✅ {message}")
            success_count += 1
        else:
            print(f"❌ {movie_name}: {message}")
            error_count += 1
    
    # Summary
    print("\n" + "=" * 60)
    print("Organization Complete!")
    print(f"✅ Successfully organized: {success_count}")
    print(f"⏭️  Skipped (existing): {skip_count}")
    print(f"❌ Errors: {error_count}")
    print("=" * 60)


if __name__ == '__main__':
    main()

