# Copyright (c) 2025-2026 Gene Ressler
# SPDX-License-Identifier: GPL-3.0-or-later

import argparse
from html.parser import HTMLParser
import sys

debug = False


def attrsToStr(attrs, omit=[]):
    return " ".join(
        tag if value is None else f'{tag}="{value}"'
        for (tag, value) in attrs
        if tag not in omit
    )


class I18nifier(HTMLParser):
    def __init__(self, *, convert_charrefs=True):
        super().__init__(convert_charrefs=convert_charrefs)
        self.spaces = 0

    def indent(self, *args, **kwargs):
        print(" " * self.spaces, *args, **kwargs)

    # Overrides cover all methods.

    def handle_starttag(self, tag, attrs):
        if debug == True:
            self.indent("start:", tag, attrsToStr(attrs), file=sys.stderr)
            self.spaces += 1

    def handle_endtag(self, tag):
        if debug == True:
            self.spaces -= 1
            self.indent("end:", tag, file=sys.stderr)

    def handle_startendtag(self, tag, attrs):
        if debug == True:
            self.indent("start/end:", tag, attrsToStr(attrs), file=sys.stderr)

    def handle_data(self, data):
        if not data.strip():
            return
        if debug == True:
            self.indent("data:", data, file=sys.stderr)

    def handle_entityref(self, name):
        if debug == True:
            self.indent("entity:", name, file=sys.stderr)

    def handle_charref(self, name):
        if debug == True:
            self.indent("charref:", name, file=sys.stderr)

    def handle_comment(self, data):
        if debug == True:
            self.indent("comment:", data, file=sys.stderr)

    def handle_decl(self, decl):
        if debug == True:
            self.indent("decl:", decl, file=sys.stderr)

    def handle_pi(self, data):
        if debug == True:
            self.indent("pi:", data)

    def unknown_decl(self, data):
        if debug == True:
            self.indent("unknown:", data, file=sys.stderr)


def quote(s):
    return f"`{s}`" if "'" in s else f"'{s}'"


def main() -> int:
    argParser = argparse.ArgumentParser(
        description="CLI support for adding i18n to component HTML"
    )
    argParser.add_argument("filename", help="Project relative path to process")
    argParser.add_argument(
        "-d",
        "--debug",
        action="store_true",
        default=False,
        help="Whether to print debug info to stderr",
    )
    args = argParser.parse_args()
    i18nifier = I18nifier()
    file = args.filename
    global debug
    debug = args.debug
    with open(file if file[0] == "/" else f"../../{file}", "r") as file:
        i18nifier.feed(file.read())


if __name__ == "__main__":
    sys.exit(main())
