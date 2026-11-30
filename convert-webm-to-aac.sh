#!/bin/bash
set -euo pipefail

# Convert .webm audio/video files to AAC audio in .m4a containers.
# Originals are only deleted after every conversion succeeds and you confirm.

SOURCE_DIR="/Users/sean/Downloads/eng rec"
OUTPUT_DIR="/Users/sean/Downloads/eng rec AAC"

if ! command -v ffmpeg >/dev/null 2>&1; then
  echo "找不到 ffmpeg。请先运行：brew install ffmpeg"
  exit 1
fi

if [[ ! -d "$SOURCE_DIR" ]]; then
  echo "找不到原始文件夹：$SOURCE_DIR"
  echo "请检查 SOURCE_DIR 路径后再运行。"
  exit 1
fi

mkdir -p "$OUTPUT_DIR"

shopt -s nullglob nocaseglob
files=("$SOURCE_DIR"/*.webm)
shopt -u nullglob nocaseglob

if (( ${#files[@]} == 0 )); then
  echo "文件夹里没有 .webm 文件：$SOURCE_DIR"
  exit 0
fi

echo "找到 ${#files[@]} 个 WebM 文件。"
echo "输出目录：$OUTPUT_DIR"
echo

converted=()
for input in "${files[@]}"; do
  filename="$(basename "$input")"
  name="${filename%.*}"
  output="$OUTPUT_DIR/$name.m4a"

  if [[ -e "$output" ]]; then
    echo "停止：目标文件已存在，为避免覆盖：$output"
    echo "请先移动/重命名该文件，或更改 OUTPUT_DIR 后再运行。"
    exit 1
  fi

  echo "转换：$filename"
  if ffmpeg -nostdin -hide_banner -loglevel error -i "$input" -vn -c:a aac -b:a 64k "$output"; then
    if [[ -s "$output" ]]; then
      converted+=("$input")
      echo "完成：$(basename "$output")"
    else
      echo "转换结果为空，停止处理：$filename"
      exit 1
    fi
  else
    rm -f "$output"
    echo "转换失败，保留所有原始文件。"
    exit 1
  fi
done

echo
echo "所有文件转换成功，共 ${#converted[@]} 个。"
read -r -p "确认删除以上源文件夹中的原始 .webm 文件？输入 DELETE 确认：" answer
if [[ "$answer" == "DELETE" ]]; then
  for input in "${converted[@]}"; do
    rm -- "$input"
  done
  echo "已删除原始 .webm 文件。"
else
  echo "已保留原始 .webm 文件。"
fi

echo "AAC 文件位于：$OUTPUT_DIR"
