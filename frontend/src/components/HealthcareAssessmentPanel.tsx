/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See LICENSE in the project root for license information.
 *--------------------------------------------------------------------------------------------*/

import {
  Dialog,
  DialogSurface,
  DialogTitle,
  DialogBody,
  DialogActions,
  Button,
  Card,
  Text,
  Badge,
  makeStyles,
  tokens,
  Divider,
} from '@fluentui/react-components'
import {
  HeartPulseRegular,
  PersonRegular,
  FoodRegular,
  PillRegular,
  CalendarRegular,
  CheckmarkCircleRegular,
  WarningRegular,
  DocumentTextRegular,
} from '@fluentui/react-icons'

const useStyles = makeStyles({
  dialogSurface: {
    maxWidth: '900px',
    width: '95vw',
    height: '90vh',
    maxHeight: '90vh',
    borderRadius: '24px',
    overflow: 'hidden',
    boxShadow: '0 25px 80px rgba(0, 0, 0, 0.2)',
  },
  dialogBody: {
    padding: '0',
    display: 'flex',
    flexDirection: 'column',
    height: '100%',
    overflowY: 'auto',
  },
  heroSection: {
    background: 'linear-gradient(135deg, #10b981 0%, #059669 50%, #047857 100%)',
    padding: '32px 40px',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    color: 'white',
  },
  heroLeft: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
  },
  heroTitle: {
    fontSize: '28px',
    fontWeight: 700,
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
  },
  heroSubtitle: {
    opacity: 0.9,
    fontSize: '14px',
  },
  riskBadgeContainer: {
    marginTop: '12px',
  },
  scoreCard: {
    backgroundColor: 'white',
    borderRadius: '20px',
    padding: '20px 28px',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    boxShadow: '0 8px 32px rgba(0, 0, 0, 0.15)',
  },
  scoreValue: {
    fontSize: '48px',
    fontWeight: 800,
    color: '#059669',
    lineHeight: 1,
  },
  scoreLabel: {
    fontSize: '12px',
    color: '#6b7280',
    marginTop: '4px',
    fontWeight: 500,
  },
  contentArea: {
    padding: '32px 40px',
    display: 'flex',
    flexDirection: 'column',
    gap: '28px',
    backgroundColor: '#f8fafc',
    flex: 1,
  },
  summaryCard: {
    backgroundColor: 'white',
    borderRadius: '16px',
    padding: '24px',
    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.06)',
    fontSize: '15px',
    lineHeight: 1.7,
    color: '#374151',
    borderLeft: '4px solid #10b981',
  },
  gridSection: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '24px',
  },
  section: {
    backgroundColor: 'white',
    borderRadius: '16px',
    padding: '24px',
    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.06)',
  },
  sectionTitle: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    marginBottom: '20px',
    fontSize: '16px',
    fontWeight: 600,
    color: '#111827',
  },
  sectionIcon: {
    fontSize: '22px',
    color: '#10b981',
  },
  vitalsGrid: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr 1fr',
    gap: '16px',
  },
  vitalCard: {
    backgroundColor: '#f0fdf4',
    borderRadius: '12px',
    padding: '16px',
    textAlign: 'center',
  },
  vitalValue: {
    fontSize: '22px',
    fontWeight: 700,
    color: '#059669',
  },
  vitalLabel: {
    fontSize: '11px',
    color: '#6b7280',
    marginTop: '4px',
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
  },
  statusGrid: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '12px',
  },
  statusItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    padding: '12px 16px',
    backgroundColor: '#f9fafb',
    borderRadius: '10px',
  },
  statusIcon: {
    fontSize: '18px',
  },
  listSection: {
    backgroundColor: 'white',
    borderRadius: '16px',
    padding: '24px',
    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.06)',
  },
  listItem: {
    display: 'flex',
    alignItems: 'flex-start',
    gap: '12px',
    padding: '10px 0',
    borderBottom: '1px solid #f3f4f6',
  },
  bulletPoint: {
    color: '#10b981',
    fontWeight: 700,
    fontSize: '18px',
    lineHeight: 1.4,
  },
  reminderSection: {
    backgroundColor: '#fef3c7',
    borderRadius: '16px',
    padding: '24px',
    border: '1px solid #fcd34d',
  },
  reminderTitle: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    marginBottom: '16px',
    fontSize: '16px',
    fontWeight: 600,
    color: '#92400e',
  },
  reminderItem: {
    padding: '8px 0',
    color: '#78350f',
    fontSize: '14px',
  },
  alertCard: {
    backgroundColor: '#fee2e2',
    borderRadius: '16px',
    padding: '24px',
    border: '1px solid #fca5a5',
  },
  footer: {
    padding: '20px 40px',
    backgroundColor: 'white',
    borderTop: '1px solid #e5e7eb',
    display: 'flex',
    justifyContent: 'flex-end',
    gap: '12px',
  },
  closeButton: {
    borderRadius: '12px',
    padding: '12px 24px',
  },
  newCallButton: {
    borderRadius: '12px',
    padding: '12px 24px',
    background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
  },
  riskBadge: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: tokens.spacingHorizontalXS,
  },
})

interface HealthcareAssessment {
  overall_score: number
  summary: string
  patient_status: {
    mood: string
    mobility: string
    diet_compliance: string
    medication_adherence: string
  }
  vitals_recorded: {
    blood_pressure: string
    heart_rate: string
    status: string
  }
  conversation_highlights: string[]
  recommendations: string[]
  follow_up_reminders: string[]
  risk_level: string
  alerts: string[]
}

interface Props {
  open: boolean
  assessment: HealthcareAssessment | null
  onClose: () => void
}

export function HealthcareAssessmentPanel({ open, assessment, onClose }: Props) {
  const styles = useStyles()

  if (!assessment) return null

  const getRiskColor = (risk: string) => {
    switch (risk.toLowerCase()) {
      case 'low': return 'success'
      case 'medium': return 'warning'
      case 'high': return 'danger'
      default: return 'informative'
    }
  }

  const getStatusIcon = (status: string) => {
    const isGood = ['good', 'confirmed', 'improving'].includes(status.toLowerCase())
    return isGood ? (
      <CheckmarkCircleRegular style={{ color: tokens.colorPaletteGreenForeground1 }} />
    ) : (
      <WarningRegular style={{ color: tokens.colorPaletteYellowForeground1 }} />
    )
  }

  return (
    <Dialog open={open} onOpenChange={(_, data) => !data.open && onClose()}>
      <DialogSurface className={styles.dialogSurface}>
        <div className={styles.dialogBody}>
          {/* Hero Section */}
          <div className={styles.heroSection}>
            <div className={styles.heroLeft}>
              <div className={styles.heroTitle}>
                <span>📋</span> Health Check-in Report
              </div>
              <div style={{ fontSize: '20px', fontWeight: 600, marginTop: '4px' }}>
                Mr. Tan Ah Kow
              </div>
              <div className={styles.heroSubtitle}>
                Daily Wellness Check-in • {new Date().toLocaleDateString('en-SG', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
              </div>
              <div className={styles.riskBadgeContainer}>
                <Badge appearance="filled" color={getRiskColor(assessment.risk_level) as any} style={{ padding: '4px 12px' }}>
                  Risk Level: {assessment.risk_level}
                </Badge>
              </div>
            </div>
            <div className={styles.scoreCard}>
              <div className={styles.scoreValue}>{assessment.overall_score}</div>
              <div className={styles.scoreLabel}>HEALTH SCORE</div>
            </div>
          </div>

          {/* Content Area */}
          <div className={styles.contentArea}>
            {/* Summary */}
            <div className={styles.summaryCard}>
              {assessment.summary}
            </div>

            {/* Vitals Section - Full Width */}
            <div className={styles.section}>
              <div className={styles.sectionTitle}>
                <HeartPulseRegular className={styles.sectionIcon} />
                Vitals Recorded
              </div>
              <div className={styles.vitalsGrid}>
                <div className={styles.vitalCard}>
                  <div className={styles.vitalValue}>{assessment.vitals_recorded.blood_pressure}</div>
                  <div className={styles.vitalLabel}>Blood Pressure</div>
                </div>
                <div className={styles.vitalCard}>
                  <div className={styles.vitalValue}>{assessment.vitals_recorded.heart_rate}</div>
                  <div className={styles.vitalLabel}>Heart Rate</div>
                </div>
                <div className={styles.vitalCard}>
                  <div className={styles.vitalValue} style={{ fontSize: '16px', color: '#059669' }}>
                    ✓ {assessment.vitals_recorded.status}
                  </div>
                  <div className={styles.vitalLabel}>Status</div>
                </div>
              </div>
            </div>

            {/* Grid: Patient Status & Conversation */}
            <div className={styles.gridSection}>
              {/* Patient Status */}
              <div className={styles.section}>
                <div className={styles.sectionTitle}>
                  <PersonRegular className={styles.sectionIcon} />
                  Patient Status
                </div>
                <div className={styles.statusGrid}>
                  <div className={styles.statusItem}>
                    {getStatusIcon(assessment.patient_status.mood)}
                    <span>Mood: <strong>{assessment.patient_status.mood}</strong></span>
                  </div>
                  <div className={styles.statusItem}>
                    {getStatusIcon(assessment.patient_status.mobility)}
                    <span>Mobility: <strong>{assessment.patient_status.mobility}</strong></span>
                  </div>
                  <div className={styles.statusItem}>
                    <FoodRegular className={styles.statusIcon} style={{ color: '#10b981' }} />
                    <span>Diet: <strong>{assessment.patient_status.diet_compliance}</strong></span>
                  </div>
                  <div className={styles.statusItem}>
                    <PillRegular className={styles.statusIcon} style={{ color: '#10b981' }} />
                    <span>Meds: <strong>{assessment.patient_status.medication_adherence}</strong></span>
                  </div>
                </div>
              </div>

              {/* Conversation Highlights */}
              <div className={styles.section}>
                <div className={styles.sectionTitle}>
                  <span style={{ fontSize: '20px' }}>📝</span>
                  Conversation Highlights
                </div>
                {assessment.conversation_highlights.map((item, index) => (
                  <div key={index} className={styles.listItem}>
                    <span className={styles.bulletPoint}>•</span>
                    <span style={{ color: '#374151', fontSize: '14px' }}>{item}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Recommendations - Full Width */}
            <div className={styles.listSection}>
              <div className={styles.sectionTitle}>
                <span style={{ fontSize: '20px' }}>💡</span>
                Recommendations
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                {assessment.recommendations.map((item, index) => (
                  <div key={index} className={styles.listItem}>
                    <span className={styles.bulletPoint}>✓</span>
                    <span style={{ color: '#374151', fontSize: '14px' }}>{item}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Follow-up Reminders */}
            <div className={styles.reminderSection}>
              <div className={styles.reminderTitle}>
                <CalendarRegular style={{ fontSize: '22px' }} />
                Follow-up Reminders
              </div>
              {assessment.follow_up_reminders.map((item, index) => (
                <div key={index} className={styles.reminderItem}>{item}</div>
              ))}
            </div>

            {/* Alerts (if any) */}
            {assessment.alerts && assessment.alerts.length > 0 && (
              <div className={styles.alertCard}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px', color: '#991b1b', fontWeight: 600 }}>
                  <WarningRegular style={{ fontSize: '22px' }} />
                  Alerts
                </div>
                {assessment.alerts.map((alert, index) => (
                  <div key={index} style={{ padding: '8px 0', color: '#991b1b' }}>{alert}</div>
                ))}
              </div>
            )}
          </div>

          {/* Footer */}
          <div className={styles.footer}>
            <Button appearance="secondary" onClick={onClose} className={styles.closeButton}>
              Close Report
            </Button>
            <Button appearance="primary" onClick={onClose} className={styles.newCallButton}>
              Start New Check-in
            </Button>
          </div>
        </div>
      </DialogSurface>
    </Dialog>
  )
}
