/**
 * 3D Html label sizing — mirrors Unity Canvas Scaler / world-space UI settings.
 * Higher distanceFactor = smaller on-screen labels.
 */
export const labelDistanceFactors = {
  organelle: 24,
  organelleNav: 22,
  molecule: 16,
  dropTarget: 18,
  hotspot: 18,
} as const

export const organelleLabelStyle = {
  padding: '6px 10px',
  borderRadius: '6px',
  fontSize: '11px',
  titleFontSize: '11px',
  descriptionFontSize: '10px',
  descriptionMaxWidth: '180px',
} as const
