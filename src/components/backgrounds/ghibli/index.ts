import React from 'react';
import { SceneBgProps } from '../Act1CityScenes';
import { renderChapter1GhibliScene } from './Chapter1GhibliScenes';
import { renderChapter2GhibliScene } from './Chapter2GhibliScenes';
import { renderChapter3GhibliScene } from './Chapter3GhibliScenes';
import { renderChapter4GhibliScene } from './Chapter4GhibliScenes';

export const renderGhibliSeriesBackground = (
  type: string,
  props: SceneBgProps,
  visualStyle?: string
): React.ReactNode | null => {
  const mappedType =
    type === 'infographic_board' && visualStyle === 'A8_ghibli'
      ? 'ghibli_infographic_board'
      : type;

  const uid = `gh_${mappedType}_${props.layer}`;
  const gProps = { ...props, uid };

  return (
    renderChapter1GhibliScene(mappedType, gProps) ??
    renderChapter2GhibliScene(mappedType, gProps) ??
    renderChapter3GhibliScene(mappedType, gProps) ??
    renderChapter4GhibliScene(mappedType, gProps) ??
    null
  );
};
