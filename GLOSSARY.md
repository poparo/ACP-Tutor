# Glossary

**Edit (ปุ่ม Edit)**: the button at the top bar after a student has picked their name, on both links. It opens a popup with เปลี่ยนชื่อ and ลบชื่อ. Pune has no Edit button because Pune is set in assets/config.js, not in the Kids List.

**ลบชื่อ (delete my name)**: inside Edit, a student removes their own name and its 4-digit PIN from the Kids List sheet, after typing the name and PIN again; the Apps Script checks the PIN first.
Not: deleting score rows. Scores stay in the Kids Scores sheet, and the Score Board hides names that are not in the Kids List.

**เปลี่ยนชื่อ (rename)**: inside Edit, a student changes their English name by typing the new name and their current PIN. Both name columns in the Kids List get the new name, the PIN stays the same, and their score rows move to the new name.

**Kids List**: the Google Sheet that is the list of names on the site, with each name's PIN hash and group.
Not: the Kids Scores sheet, which holds score rows.
