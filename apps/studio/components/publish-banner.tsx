import { PublishIcon } from "@sanity/icons/Publish";
import { Button, Card, Flex, Text } from "@sanity/ui";
import { getPublishedId, useFormValue } from "sanity";
import {
  useDocumentOperation,
  useDocumentPairPermissions,
  useEditState,
} from "sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy";

export default function PublishBanner({ type }: { type: string }) {
  const id = useFormValue(["_id"]);

  return typeof id === "string" ? <Banner id={getPublishedId(id)} type={type} /> : null;
}

interface BannerProps {
  id: string;
  type: string;
}

function Banner({ id, type }: BannerProps) {
  const { draft } = useEditState(id, type);
  const { publish } = useDocumentOperation(id, type);
  const [isAllowed] = useDocumentPairPermissions({ id, type, permission: "publish" });

  return !draft || !isAllowed ? null : (
    <Card marginBottom={5} padding={4} radius={3} shadow={1} tone="positive">
      <Flex align="center" gap={4} justify="space-between" wrap="wrap">
        <Text size={2} weight="semibold">
          Your changes are not on the website yet.
        </Text>
        <Button
          disabled={publish.disabled !== false}
          fontSize={2}
          icon={PublishIcon}
          onClick={() => publish.execute()}
          padding={4}
          text="Publish to website"
          tone="positive"
        />
      </Flex>
    </Card>
  );
}
