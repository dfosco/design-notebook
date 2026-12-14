function mapEntries(entries, mapArtifact) {
  return entries.map(entry => entry.type === 'group'
    ? { ...entry, children: mapEntries(entry.children, mapArtifact) }
    : mapArtifact(entry))
}

export function compactGraph(graph) {
  const indexes = new Map(graph.artifacts.map((artifact, index) => [artifact, index]))
  const projectEntry = ({ artifact, ...entry }) => ({ ...entry, artifactIndex: indexes.get(artifact) })
  return {
    ...graph,
    artifacts: graph.artifacts.map(artifact => {
      if (artifact.kind !== 'canvas' || !artifact.descriptor) return artifact
      const { widgets, connectors, sources, ...descriptor } = artifact.descriptor
      return { ...artifact, descriptor }
    }),
    entries: mapEntries(graph.entries, projectEntry),
    sidebarEntries: mapEntries(graph.sidebarEntries, projectEntry),
  }
}

export function expandGraph(graph) {
  const projectEntry = ({ artifactIndex, ...entry }) => ({ ...entry, artifact: graph.artifacts[artifactIndex] })
  return {
    ...graph,
    entries: mapEntries(graph.entries, projectEntry),
    sidebarEntries: mapEntries(graph.sidebarEntries, projectEntry),
  }
}
