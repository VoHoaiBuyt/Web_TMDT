"""CLI entrypoint for VOLTGEAR FastAPI backend."""

from __future__ import annotations

import argparse
import sys

import uvicorn


def main(argv: list[str] | None = None) -> None:
    """Run VOLTGEAR status check or start the uvicorn API server."""
    parser = argparse.ArgumentParser(
        prog="project-tmdt",
        description="VOLTGEAR FastAPI backend CLI",
    )
    parser.add_argument(
        "--serve",
        action="store_true",
        help="Khởi chạy máy chủ FastAPI với uvicorn.",
    )
    parser.add_argument("--host", default="127.0.0.1", help="Host lắng nghe (mặc định: 127.0.0.1)")
    parser.add_argument("--port", type=int, default=8000, help="Cổng lắng nghe (mặc định: 8000)")
    parser.add_argument("--reload", action="store_true", help="Bật tự động tải lại khi sửa code")

    args = parser.parse_args(argv if argv is not None else sys.argv[1:])

    if args.serve:
        uvicorn.run("project_tmdt.main:app", host=args.host, port=args.port, reload=args.reload)
        return

    print("VOLTGEAR API ready (service=voltgear-api). Use `project-tmdt --serve` or `uv run uvicorn project_tmdt.main:app --reload` to start.")
