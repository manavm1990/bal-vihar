import type { FieldProps } from "sanity";
import styled from "styled-components";

export default function FormField(props: FieldProps) {
  const { description } = props;

  return !description || typeof description !== "string"
    ? props.renderDefault(props)
    : props.renderDefault({
        ...props,
        description: <LargeDescription>{description}</LargeDescription>,
      });
}

const LargeDescription = styled.span`
  display: block;
  font-size: 1.0625rem;
  line-height: 1.5;
`;
