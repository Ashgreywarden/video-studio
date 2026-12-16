import { MyComposition } from "./Composition";
import { ShortComposition } from "./Short";
import { AnimatedComposition } from "./Short2";
import { PlanTomorrowTonightComposition } from "./weekly/PlanTomorrowTonight";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <MyComposition />
      <ShortComposition />
      <AnimatedComposition />
      <PlanTomorrowTonightComposition />
    </>
  );
};
