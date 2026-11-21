"""Persist the Immonation website's allowlisted audit events on the Docker host."""

import argparse
from contextlib import closing
from datetime import date
import json
import os
from pathlib import Path
import re
import sqlite3
import subprocess
import sys
from time import sleep


REFERENCE = re.compile(r"[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}")
MAIL_STATUS = frozenset(("accepted", "failed", "disabled"))
STATUS = {"received": frozenset(("open",)), "immonation": MAIL_STATUS, "atondix": MAIL_STATUS}
SCHEMA = """
CREATE TABLE IF NOT EXISTS website_lead_events (
    reference TEXT NOT NULL,
    channel TEXT NOT NULL,
    status TEXT NOT NULL,
    recorded_day TEXT NOT NULL,
    PRIMARY KEY (reference, channel, status)
) WITHOUT ROWID
"""


def parse_event(line):
    timestamp, separator, message = line.partition(" ")
    if not separator or not message.startswith("{"):
        return None
    try:
        entry = json.loads(message)
        day = date.fromisoformat(timestamp[:10]).isoformat()
    except ValueError:
        return None
    if not isinstance(entry, dict) or entry.get("event") != "website_lead":
        return None
    reference, channel, status = (entry.get(key) for key in ("reference", "channel", "status"))
    if not all(isinstance(value, str) for value in (reference, channel, status)):
        return None
    if REFERENCE.fullmatch(reference) is None or status not in STATUS.get(channel, ()):
        return None
    return reference, channel, status, day


def collect(db, lines):
    for line in lines:
        event = parse_event(line)
        if event:
            with db:
                db.execute("INSERT OR IGNORE INTO website_lead_events VALUES (?, ?, ?, ?)", event)


def follow_container(db, container):
    while True:
        with subprocess.Popen(
            ["docker", "logs", "--timestamps", "--follow", container],
            stdout=subprocess.PIPE,
            stderr=subprocess.DEVNULL,
            text=True,
            errors="replace",
        ) as process:
            try:
                collect(db, process.stdout)
            finally:
                process.terminate()
        sleep(2)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("database", type=Path)
    parser.add_argument("--container", default="atondix-immonationgmbh")
    parser.add_argument("--stdin", action="store_true", help="Read timestamped lines from stdin.")
    args = parser.parse_args()

    os.umask(0o077)
    with closing(sqlite3.connect(args.database)) as db:
        db.execute(SCHEMA)
        if args.stdin:
            collect(db, sys.stdin)
        else:
            follow_container(db, args.container)


if __name__ == "__main__":
    main()
