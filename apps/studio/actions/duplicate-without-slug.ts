/**
 * Allows users to create a new document by copying an existing one without
 * carrying over the slug.
 */
import type { DuplicateActionProps, DuplicateDocumentActionComponent } from "sanity";

const wrappedActions = new WeakMap<
  DuplicateDocumentActionComponent,
  DuplicateDocumentActionComponent
>();

/**
 * Wraps Sanity's built-in Duplicate action so the copy starts without a slug.
 * A copied slug would collide with the original's URL;
 * the editor must generate a new one.
 *
 * @example
 * actions: (prev) => prev.map((a) => (a.action === "duplicate" ? createDuplicateWithoutSlug(a) : a))
 */
export function createDuplicateWithoutSlug(originalAction: DuplicateDocumentActionComponent) {
  const cached = wrappedActions.get(originalAction);
  if (cached) return cached;

  const DuplicateWithoutSlugAction = (props: DuplicateActionProps) =>
    originalAction({
      ...props,
      mapDocument: (document) => {
        // Honor any mapping already supplied, then drop the slug from the result.
        const { slug, ...rest } = props.mapDocument ? props.mapDocument(document) : document;
        return rest;
      },
    });

  // Studio identifies actions by this name (e.g. to find "duplicate"), so the wrapper must carry it over.
  DuplicateWithoutSlugAction.action = originalAction.action;

  wrappedActions.set(originalAction, DuplicateWithoutSlugAction);

  return DuplicateWithoutSlugAction;
}
