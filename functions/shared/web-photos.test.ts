import { equal } from "node:assert/strict";
import { test } from "node:test";
import { getDriveFileId, isPublicWebLink } from "./web-photos";

test("Drive share links give up their file id and other links are left alone", () => {
  equal(getDriveFileId("https://drive.google.com/file/d/abc_123/view?usp=sharing"), "abc_123");
  equal(getDriveFileId("https://drive.google.com/open?id=abc_123"), "abc_123");
  equal(getDriveFileId("https://drive.google.com/drive/folders/abc_123"), null);
  equal(getDriveFileId("https://example.com/file/d/abc_123/view"), null);
});

test("private addresses and other protocols are refused", () => {
  equal(isPublicWebLink("https://example.com/a.jpg"), true);
  equal(isPublicWebLink("http://localhost/a.jpg"), false);
  equal(isPublicWebLink("http://169.254.169.254/latest"), false);
  equal(isPublicWebLink("file:///etc/passwd"), false);
  equal(isPublicWebLink("asha.jpg"), false);
});
