import { apiVersion } from "@bv/schemas/constants";
import { Button, Card, Flex, Spinner, Text } from "@sanity/ui";
import { type ReactNode, Suspense, use } from "react";
import { type LayoutProps, useClient } from "sanity";
import { createGlobalStyle } from "styled-components";
import { loadPeople } from "../access-store";
import { DEMO_VIEWS } from "../roles";
import useViewAs from "./use-view-as";

const FontFaces = createGlobalStyle`
  @font-face {
    font-family: "Baloo 2";
    font-style: normal;
    font-weight: 400 800;
    font-display: swap;
    src: url("/static/fonts/baloo-2-latin.woff2") format("woff2");
  }
`;

/** Makes Publish, the one action that finishes an edit, large enough to spot without hunting. */
const LargeStudioText = createGlobalStyle`
  button[data-testid="action-publish"] {
    min-height: 3.5rem;
    min-width: 12rem;
    font-size: 1.25rem;
    font-weight: 600;
  }

  button[data-testid="action-publish"] * {
    font-size: inherit;
  }
`;

/**
 * Wraps the Studio: loads the people list before anything renders and, while
 * previewing another role, shows a banner with a way back to the full view.
 */
export default function Layout(props: LayoutProps) {
  const { switchView, viewAs } = useViewAs();

  const studio = (
    <Suspense
      fallback={
        <Flex align="center" height="fill" justify="center">
          <Spinner muted />
        </Flex>
      }
    >
      <AccessGate>{props.renderDefault(props)}</AccessGate>
    </Suspense>
  );

  return (
    <>
      <FontFaces />
      <LargeStudioText />
      {!viewAs ? (
        studio
      ) : (
        <Flex direction="column" height="fill">
          <Card borderBottom padding={2} tone="caution">
            <Flex align="center" gap={3} justify="center" wrap="wrap">
              <Text size={1}>
                Viewing as <strong>{DEMO_VIEWS[viewAs].title}</strong>: their menus and locked
                fields.
              </Text>
              <Button
                fontSize={1}
                mode="ghost"
                onClick={() => switchView(null)}
                padding={2}
                text="Back to full view"
              />
            </Flex>
          </Card>
          <Flex direction="column" flex={1} overflow="hidden">
            {studio}
          </Flex>
        </Flex>
      )}
    </>
  );
}

function AccessGate({ children }: { children: ReactNode }) {
  use(loadPeople(useClient({ apiVersion })));

  return children;
}
