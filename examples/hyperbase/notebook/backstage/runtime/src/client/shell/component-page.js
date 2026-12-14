import React from 'react'
import { StoryPreview } from './story-preview.js'

export function ComponentPage({ artifact }) {
  const stories = artifact.storyPaths ?? []
  return React.createElement('section', { 'data-notebook-component': artifact.id },
    React.createElement('h1', null, artifact.title),
    stories.length
      ? stories.map(storyId => React.createElement(StoryPreview, { key: storyId, item: { kind: 'component', storyId } }))
      : React.createElement('p', { role: 'status' }, 'This component has no story files.'),
  )
}
