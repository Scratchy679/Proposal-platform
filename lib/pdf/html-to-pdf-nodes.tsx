import React from 'react'
import { Text, View, StyleSheet } from '@react-pdf/renderer'

const styles = StyleSheet.create({
  h1: { fontSize: 22, fontWeight: 'bold', marginBottom: 8, marginTop: 16 },
  h2: { fontSize: 18, fontWeight: 'bold', marginBottom: 6, marginTop: 14 },
  h3: { fontSize: 14, fontWeight: 'bold', marginBottom: 4, marginTop: 12 },
  p: { fontSize: 11, marginBottom: 8, lineHeight: 1.6 },
  li: { fontSize: 11, marginBottom: 4, marginLeft: 16 },
  listContainer: { marginBottom: 8 },
})

interface ParsedNode {
  type: string
  children: (ParsedNode | string)[]
  ordered?: boolean
}

function parseHtml(html: string): ParsedNode[] {
  const nodes: ParsedNode[] = []
  const tagPattern = /<(\/?)(\w+)([^>]*)>|([^<]+)/g
  const stack: ParsedNode[] = []
  let current: ParsedNode[] = nodes

  let match: RegExpExecArray | null
  while ((match = tagPattern.exec(html)) !== null) {
    const [, closing, tag, , text] = match

    if (text) {
      const decoded = text.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&nbsp;/g, ' ')
      if (decoded.trim()) current.push(decoded as unknown as ParsedNode)
      continue
    }

    const tagLower = tag.toLowerCase()

    if (closing) {
      if (stack.length > 0) {
        stack.pop()
        current = stack.length > 0 ? stack[stack.length - 1].children as ParsedNode[] : nodes
      }
      continue
    }

    const voidTags = ['br', 'hr', 'img']
    const node: ParsedNode = { type: tagLower, children: [] }

    if (tagLower === 'br') {
      current.push({ type: 'br', children: [] })
      continue
    }

    current.push(node)

    if (!voidTags.includes(tagLower)) {
      stack.push(node)
      current = node.children as ParsedNode[]
    }
  }

  return nodes
}

function renderInlineChildren(children: (ParsedNode | string)[]): React.ReactNode {
  return children.map((child, i) => {
    if (typeof child === 'string') return <React.Fragment key={i}>{child}</React.Fragment>
    if (child.type === 'strong' || child.type === 'b') {
      return <Text key={i} style={{ fontWeight: 'bold' }}>{renderInlineChildren(child.children)}</Text>
    }
    if (child.type === 'em' || child.type === 'i') {
      return <Text key={i} style={{ fontStyle: 'italic' }}>{renderInlineChildren(child.children)}</Text>
    }
    if (child.type === 'br') return <Text key={i}>{'\n'}</Text>
    return <React.Fragment key={i}>{renderInlineChildren(child.children)}</React.Fragment>
  })
}

function renderNode(node: ParsedNode | string, index: number): React.ReactNode {
  if (typeof node === 'string') return null

  switch (node.type) {
    case 'h1':
      return <Text key={index} style={styles.h1}>{renderInlineChildren(node.children)}</Text>
    case 'h2':
      return <Text key={index} style={styles.h2}>{renderInlineChildren(node.children)}</Text>
    case 'h3':
      return <Text key={index} style={styles.h3}>{renderInlineChildren(node.children)}</Text>
    case 'p':
      return <Text key={index} style={styles.p}>{renderInlineChildren(node.children)}</Text>
    case 'ul':
    case 'ol':
      return (
        <View key={index} style={styles.listContainer}>
          {node.children.filter(c => typeof c !== 'string').map((li, liIdx) => {
            if (typeof li === 'string') return null
            const bullet = node.type === 'ol' ? `${liIdx + 1}. ` : '• '
            return (
              <Text key={liIdx} style={styles.li}>
                {bullet}{renderInlineChildren(li.children)}
              </Text>
            )
          })}
        </View>
      )
    case 'li':
      return <Text key={index} style={styles.li}>• {renderInlineChildren(node.children)}</Text>
    case 'strong':
    case 'b':
      return <Text key={index} style={{ fontWeight: 'bold' }}>{renderInlineChildren(node.children)}</Text>
    case 'em':
    case 'i':
      return <Text key={index} style={{ fontStyle: 'italic' }}>{renderInlineChildren(node.children)}</Text>
    default:
      if (node.children.length > 0) {
        return <React.Fragment key={index}>{node.children.map((c, i) => renderNode(c as ParsedNode, i))}</React.Fragment>
      }
      return null
  }
}

export function htmlToPdfNodes(html: string): React.ReactNode[] {
  const nodes = parseHtml(html)
  return nodes.map((node, i) => renderNode(node, i)).filter(Boolean)
}
