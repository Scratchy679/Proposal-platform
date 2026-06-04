import React from 'react'
import { Document, Page, View, Text, Image, StyleSheet } from '@react-pdf/renderer'
import { htmlToPdfNodes } from './html-to-pdf-nodes'
import { formatCurrency } from '../money'

const styles = StyleSheet.create({
  page: {
    paddingTop: 60,
    paddingBottom: 60,
    paddingHorizontal: 60,
    fontFamily: 'Helvetica',
    fontSize: 11,
    color: '#1a1a1a',
  },
  header: {
    marginBottom: 32,
    borderBottomWidth: 2,
    borderBottomColor: '#0284c7',
    paddingBottom: 16,
  },
  headerTitle: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#0c4a6e',
    marginBottom: 4,
  },
  headerMeta: {
    fontSize: 10,
    color: '#64748b',
  },
  content: {
    marginBottom: 32,
  },
  signatureSection: {
    marginTop: 32,
    paddingTop: 24,
    borderTopWidth: 1,
    borderTopColor: '#e2e8f0',
  },
  signatureLabel: {
    fontSize: 10,
    color: '#64748b',
    marginBottom: 8,
  },
  signatureImage: {
    width: 200,
    height: 60,
    marginBottom: 4,
  },
  signatureLine: {
    width: 200,
    borderBottomWidth: 1,
    borderBottomColor: '#1a1a1a',
    marginBottom: 4,
  },
  signatureName: {
    fontSize: 10,
    color: '#1a1a1a',
  },
  footer: {
    position: 'absolute',
    bottom: 30,
    left: 60,
    right: 60,
    textAlign: 'center',
    fontSize: 9,
    color: '#94a3b8',
  },
})

interface ProposalPdfProps {
  title: string
  clientName: string
  amountCents: number
  currency: string
  content: string
  signatureData: string
  signedAt: string
}

export function ProposalPdf({
  title,
  clientName,
  amountCents,
  currency,
  content,
  signatureData,
  signedAt,
}: ProposalPdfProps) {
  const formattedDate = new Date(signedAt).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })

  return (
    <Document title={title} author="Proposal Platform">
      <Page size="A4" style={styles.page}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>{title}</Text>
          <Text style={styles.headerMeta}>
            Prepared for {clientName} · {formatCurrency(amountCents, currency)} · Signed {formattedDate}
          </Text>
        </View>

        {/* Proposal Content */}
        <View style={styles.content}>
          {htmlToPdfNodes(content)}
        </View>

        {/* Signature */}
        <View style={styles.signatureSection}>
          <Text style={styles.signatureLabel}>Client Signature</Text>
          {signatureData && (
            <Image src={signatureData} style={styles.signatureImage} />
          )}
          <View style={styles.signatureLine} />
          <Text style={styles.signatureName}>{clientName} · {formattedDate}</Text>
        </View>

        {/* Footer */}
        <Text style={styles.footer} fixed>
          This document was electronically signed and is legally binding.
        </Text>
      </Page>
    </Document>
  )
}
