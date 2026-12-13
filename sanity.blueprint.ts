import { defineBlueprint, defineDocumentFunction } from "@sanity/blueprints";

export default defineBlueprint({
  resources: [
    defineDocumentFunction({
      name: "import-photo-links",
      displayName: "Import photos from pasted links",
      // Up to 40 links, fetched four at a time.
      timeout: 600,
      event: {
        on: ["create", "update"],
        // The handler clears pasteLinks when it finishes, which stops this filter matching, so
        // its own write can't trigger it again.
        filter: '_type == "photoAlbum" && defined(pasteLinks) && pasteLinks != ""',
        projection: "{_id, _rev, pasteLinks}",
        resource: { type: "dataset", id: "x5wq3sbt.production" },
      },
    }),
    defineDocumentFunction({
      name: "import-spreadsheet",
      displayName: "Import calendar, teachers, admins and volunteers from Excel",
      // A sheet of people can link to dozens of headshots, fetched four at a time.
      timeout: 600,
      event: {
        on: ["create", "update"],
        // The handler records the file it imported in processedFile, which stops this filter
        // matching until a different file is attached, so its own write can't trigger it again.
        filter:
          '_type == "spreadsheetImport" && defined(file.asset) && file.asset._ref != processedFile',
        projection:
          '{_id, kind, schoolYear, "fileRef": file.asset._ref, "fileUrl": file.asset->url}',
        resource: { type: "dataset", id: "x5wq3sbt.production" },
      },
    }),
  ],
});
