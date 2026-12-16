import { MyComposition } from "./Composition";
import { ShortComposition } from "./Short";
import { AnimatedComposition } from "./Short2";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <MyComposition />
      <ShortComposition />
      <AnimatedComposition />
    </>
  );
};
