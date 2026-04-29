# eDNA Sequence Sample Files

This directory contains sample sequence files for testing the eDNA module.

## Files Available

### 1. `edna_sample.fasta` (Recommended)
- **Format:** FASTA
- **Content:** 5 sample sequences from different marine species
- **Species included:**
  - Sardinella longiceps (Indian Oil Sardine)
  - Rastrelliger kanagurta (Indian Mackerel)
  - Epinephelus tauvina (Greasy Grouper)
  - Carangoides malabaricus (Malabar Trevally)
  - Lutjanus johnii (John's Snapper)
- **Use this file for:**
  - Testing FASTA format upload
  - Multiple sequence testing
  - Realistic marine eDNA data

### 2. `edna_sample_simple.txt`
- **Format:** Plain Text (single sequence)
- **Content:** Simple DNA sequence without headers
- **Use this file for:**
  - Quick testing
  - Text format upload testing
  - Simple sequence upload

## How to Use

1. **Upload FASTA file:**
   - Go to eDNA module
   - Enter Sample ID (e.g., "EDNA001")
   - Click "Upload Sequence"
   - Select `edna_sample.fasta`

2. **Upload Text file:**
   - Go to eDNA module
   - Enter Sample ID (e.g., "EDNA002")
   - Click "Upload Sequence"
   - Select `edna_sample_simple.txt`

## File Format Notes

### FASTA Format:
```
>sequence_identifier|species_name|gene|location
ATGCGATCGATCG...
GCTAGCTAGCTAG...
```

### Text Format:
```
ATGCGATCGATCG...
GCTAGCTAGCTAG...
```

## File Locations

- Windows: `data\sample\edna_sample.fasta`
- Linux/Mac: `data/sample/edna_sample.fasta`

## Notes

- These are synthetic sequences for testing purposes
- Real eDNA sequences would be much longer
- The sequences follow standard DNA nucleotide format (A, T, G, C)

