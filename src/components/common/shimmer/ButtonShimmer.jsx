import React from "react";
import ShimmerBlock from "./ShimmerBlock";

export default function ButtonShimmer({
  width = 140,
  height = 40,
  radius = 10,
}) {
  return <ShimmerBlock width={width} height={height} radius={radius} />;
}
