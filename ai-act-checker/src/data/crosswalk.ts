/**
 * The rows that this app uses of NIST's "AI RMF to ISO/IEC FDIS 42001 AI Management system
 * Crosswalk". NIST writes the controls as B.x, after the guidance in Annex B of the standard. The
 * controls themselves have the same numbers in Annex A.
 * https://airc.nist.gov/docs/NIST_AI_RMF_to_ISO_IEC_42001_Crosswalk.pdf
 */
export const CROSSWALK: Record<string, string[]> = {
  'GOVERN 1.2': ['A.9.3', 'A.6.1.2', 'A.6.1.3', 'A.10.3', 'A.2.2', '4.4', '5.2'],
  'GOVERN 1.6': ['A.4.5', 'A.4.3', 'A.4.4', 'A.4.6', 'A.4.2'],
  'GOVERN 2.1': ['9.1', '5.3', '7.1', '7.3', '7.4', 'A.3.2'],
  'GOVERN 2.2': ['7.2'],
  'GOVERN 3.2': ['A.6.1.3', 'A.9.3', 'A.4.6', 'A.5.3', '7.2', 'A.3.2'],
  'GOVERN 4.3': ['A.6.2.4', 'A.6.2.6', 'A.6.2.7', 'A.8.2', 'A.8.3', 'A.8.4', 'A.8.5', 'A.6.1.2', 'A.6.1.3'],
  'GOVERN 6.1': ['A.10.2', 'A.10.3'],
  'MAP 1.1': ['6.1.4', 'A.5.2', 'A.5.3', 'A.5.4', 'A.5.5'],
  'MAP 2.3': ['A.6.1.3', 'A.6.2.7', 'A.7.2', 'A.7.3', 'A.7.4', 'A.7.5', 'A.7.6', 'A.6.2.4'],
  'MAP 3.5': ['A.6.1.3', 'A.6.2.7', 'A.8.2'],
  'MAP 5.1': ['6.1.2', 'A.5.2'],
  'MEASURE 2.4': ['9.1', 'A.6.2.6', 'A.6.2.8'],
  'MEASURE 2.6': ['A.6.2.8', 'A.6.2.6', 'A.6.2.4', '8.2'],
  'MEASURE 2.7': ['A.7.2', 'A.3.2', 'A.2.3', 'A.5.2', 'A.6.1.2', 'A.6.2.3', 'A.9.3'],
  'MANAGE 1.2': ['9.3.3', '6.1.2', '6.1.3', '6.1.4'],
  'MANAGE 2.3': ['10.2', '6.1.1', '6.1.2', '6.1.3'],
}
