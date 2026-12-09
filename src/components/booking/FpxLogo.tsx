import React from 'react';
import Svg, { Path, Text as SvgText } from 'react-native-svg';

/** FPX wordmark (two chevrons + "FPX"), drawn as vectors so it stays sharp. */
export default function FpxLogo({ height = 18 }: { height?: number }) {
  const width = height * (64 / 20);
  return (
    <Svg width={width} height={height} viewBox="0 0 64 20">
      <Path d="M8.5 1L1 10l7.5 9V13.8L5 10l3.5-3.8z" fill="#4A90D9" />
      <Path d="M10.5 1L18 10l-7.5 9V13.8L14 10l-3.5-3.8z" fill="#1F2A5C" />
      <SvgText
        x={21}
        y={16}
        fill="#1F2A5C"
        fontFamily="Montserrat"
        fontWeight="800"
        fontSize={16}
      >
        FPX
      </SvgText>
    </Svg>
  );
}
