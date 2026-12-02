import { type NavbarProps, useWorkspace } from "sanity";
import { useStateLink } from "sanity/router";
import { createGlobalStyle } from "styled-components";

export default function Navbar(props: NavbarProps) {
  const { title } = useWorkspace();
  const { href } = useStateLink({ state: {} });

  return (
    <>
      <HomeLink $href={href} $title={title} />
      {props.renderDefault(props)}
    </>
  );
}

// Sanity has no hook for the title, so this leans on its navbar test id, the workspace menu id and
// the logo link (same root href as its HomeButton). Recheck after a Studio major upgrade.
const HomeLink = createGlobalStyle<{ $href: string; $title: string }>`
  [data-testid="studio-navbar"] #workspace-menu {
    display: none;
  }

  [data-testid="studio-navbar"] a[href=${({ $href }) => JSON.stringify($href)}] {
    align-items: center;
    gap: 0.75rem;
    padding: 0.375rem 0.875rem 0.375rem 0.5rem;
  }

  [data-testid="studio-navbar"] a[href=${({ $href }) => JSON.stringify($href)}]::after {
    content: ${({ $title }) => JSON.stringify($title)};
    font-size: 1.125rem;
    font-weight: 600;
    white-space: nowrap;
  }

  [data-testid="studio-navbar"] a[href=${({ $href }) => JSON.stringify($href)}]:hover {
    filter: brightness(1.2);
  }
`;
