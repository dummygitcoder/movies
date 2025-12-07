#!/usr/bin/env python3
"""
Movie File Organizer Script

This script organizes your messy movie collection by:
1. Detecting video files (.mp4, .mkv, .avi, etc.)
2. Finding corresponding screencaps files (.zip)
3. Creating organized folder structure: /Movies/MovieName/
4. Moving video and screencaps into the folder

Usage:
    python organize_movies.py <source_directory> [--dry-run]

Example:
    python organize_movies.py "D:\Movies" --dry-run
    python organize_movies.py "D:\Movies"
"""

import os
import shutil
import argparse
from pathlib import Path
from typing import List, Tuple, Optional

# Video file extensions
VIDEO_EXTENSIONS = {'.mp4', '.mkv', '.avi', '.mov', '.wmv', '.flv', '.webm', '.m4v'}

# Screencap file extensions
SCREENCAP_EXTENSIONS = {'.zip'}


def find_video_files(directory: Path) -> List[Path]:
    """Find all video files in the directory."""
    videos = []
    for ext in VIDEO_EXTENSIONS:
        videos.extend(directory.glob(f'*{ext}'))
        videos.extend(directory.glob(f'*{ext.upper()}'))
    return videos


def find_screencap_file(video_path: Path) -> Optional[Path]:
    """Find corresponding screencap file for a video."""
    base_name = video_path.stem
    
    # Try to find ZIP file with same base name
    for ext in SCREENCAP_EXTENSIONS:
        screencap = video_path.parent / f"{base_name}{ext}"
        if screencap.exists():
            return screencap
        screencap = video_path.parent / f"{base_name}{ext.upper()}"
        if screencap.exists():
            return screencap
    
    # Try common variations
    variations = [
        f"{base_name}_screencaps{ext}",
        f"{base_name}_caps{ext}",
        f"{base_name}_screenshots{ext}",
        f"{base_name}_sc{ext}",
    ]
    
    for variation in variations:
        for ext in SCREENCAP_EXTENSIONS:
            screencap = video_path.parent / variation
            if screencap.exists():
                return screencap
            screencap = video_path.parent / variation.upper()
            if screencap.exists():
                return screencap
    
    return None


def sanitize_folder_name(name: str) -> str:
    """Sanitize movie name for use as folder name."""
    # Remove file extension if present
    name = Path(name).stem
    
    # Remove common patterns
    name = name.replace('_', ' ')
    name = name.replace('.', ' ')
    
    # Remove year patterns like (2023) or [2023]
    import re
    name = re.sub(r'[\[\(]\d{4}[\]\)]', '', name)
    
    # Remove quality indicators
    name = re.sub(r'\b(1080p|720p|480p|4K|HD|SD|BluRay|DVD|WEBRip|BRRip)\b', '', name, flags=re.IGNORECASE)
    
    # Remove release group patterns
    name = re.sub(r'\[.*?\]', '', name)
    name = re.sub(r'\(.*?\)', '', name)
    
    # Clean up whitespace
    name = ' '.join(name.split())
    
    # Remove invalid characters for Windows
    invalid_chars = '<>:"/\\|?*'
    for char in invalid_chars:
        name = name.replace(char, '')
    
    return name.strip()


def organize_movies(source_dir: Path, target_dir: Path, dry_run: bool = False) -> None:
    """Organize movies into folder structure."""
    if not source_dir.exists():
        print(f"Error: Source directory does not exist: {source_dir}")
        return
    
    # Create target directory if it doesn't exist
    if not dry_run:
        target_dir.mkdir(parents=True, exist_ok=True)
    
    videos = find_video_files(source_dir)
    print(f"Found {len(videos)} video file(s)")
    
    organized = 0
    skipped = 0
    errors = 0
    
    for video in videos:
        try:
            movie_name = sanitize_folder_name(video.name)
            if not movie_name:
                print(f"⚠️  Skipping {video.name} (could not determine movie name)")
                skipped += 1
                continue
            
            movie_folder = target_dir / movie_name
            screencap = find_screencap_file(video)
            
            if dry_run:
                print(f"\n📁 Would create: {movie_folder}")
                print(f"   📹 Would move: {video.name}")
                if screencap:
                    print(f"   📦 Would move: {screencap.name}")
                else:
                    print(f"   ⚠️  No screencap file found for {video.name}")
            else:
                # Create movie folder
                movie_folder.mkdir(parents=True, exist_ok=True)
                
                # Move video file
                target_video = movie_folder / video.name
                if target_video.exists():
                    print(f"⚠️  Skipping {video.name} (target already exists)")
                    skipped += 1
                    continue
                
                shutil.move(str(video), str(target_video))
                print(f"✅ Moved video: {video.name} → {movie_folder.name}/")
                
                # Move screencap file if found
                if screencap:
                    target_screencap = movie_folder / screencap.name
                    if not target_screencap.exists():
                        shutil.move(str(screencap), str(target_screencap))
                        print(f"   ✅ Moved screencap: {screencap.name}")
                    else:
                        print(f"   ⚠️  Screencap already exists, skipping")
                else:
                    print(f"   ⚠️  No screencap file found")
            
            organized += 1
            
        except Exception as e:
            print(f"❌ Error processing {video.name}: {e}")
            errors += 1
    
    print(f"\n{'='*60}")
    print(f"Summary:")
    print(f"  ✅ Organized: {organized}")
    print(f"  ⏭️  Skipped: {skipped}")
    print(f"  ❌ Errors: {errors}")
    if dry_run:
        print(f"\n⚠️  DRY RUN MODE - No files were actually moved")


def main():
    parser = argparse.ArgumentParser(
        description='Organize movie files into folder structure'
    )
    parser.add_argument(
        'source',
        type=str,
        help='Source directory containing messy movie files'
    )
    parser.add_argument(
        '--target',
        type=str,
        default=None,
        help='Target directory (default: source/Movies)'
    )
    parser.add_argument(
        '--dry-run',
        action='store_true',
        help='Show what would be done without actually moving files'
    )
    
    args = parser.parse_args()
    
    source_dir = Path(args.source).resolve()
    target_dir = Path(args.target).resolve() if args.target else source_dir / 'Movies'
    
    print(f"Source directory: {source_dir}")
    print(f"Target directory: {target_dir}")
    print(f"Mode: {'DRY RUN' if args.dry_run else 'LIVE'}")
    print(f"{'='*60}\n")
    
    if not args.dry_run:
        response = input("This will move files. Continue? (yes/no): ")
        if response.lower() not in ['yes', 'y']:
            print("Cancelled.")
            return
    
    organize_movies(source_dir, target_dir, args.dry_run)


if __name__ == '__main__':
    main()

