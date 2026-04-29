# User Manual

## Overview

The AI Driven Unified Marine Data Platform is designed for marine scientists, researchers, and policymakers to manage and analyze oceanographic, fisheries, taxonomy, and molecular biology data in a unified system.

## User Roles

### Admin
- Full access to all modules
- User management
- Data upload and deletion
- System configuration

### Scientist
- Full data access
- Data upload and modification
- Analytics access
- Report generation

### Researcher
- View and search data
- Upload own research data
- Access analytics
- Limited modification rights

### Policy Viewer
- Read-only access
- View dashboards and reports
- Access to analytics results
- No data modification

## Getting Started

### Login
1. Navigate to the login page
2. Enter your username and password
3. Default admin credentials:
   - Username: `admin`
   - Password: `admin123`

### Dashboard
After login, you'll see the main dashboard with:
- Overview statistics
- Quick access to modules
- Recent data visualizations
- System status

## Modules

### 1. Oceanographic Data Module

**Purpose:** Manage physical, chemical, and biological oceanographic measurements.

**Features:**
- View oceanographic records with filters
- Interactive map visualization
- Time-series charts
- Upload CSV files
- Filter by date, location, and parameters

**How to Use:**
1. Navigate to "Oceanographic" from sidebar
2. Use filters to narrow down records
3. Click on map markers to see details
4. Upload new data via CSV upload feature

**Data Fields:**
- Station ID
- Latitude/Longitude
- Depth (meters)
- Temperature (°C)
- Salinity (PSU)
- Dissolved Oxygen (mg/L)
- Chlorophyll-a (mg/L)
- pH
- Sample Date

### 2. Fisheries & Biodiversity Module

**Purpose:** Manage species records, abundance, and distribution data.

**Features:**
- Species records management
- Distribution mapping
- Abundance trends
- Species filtering
- CSV data upload

**How to Use:**
1. Navigate to "Fisheries" module
2. Filter by species name
3. View distribution on map
4. Analyze abundance trends in charts
5. Upload fisheries data via CSV

**Data Fields:**
- Station ID
- Location (Lat/Lon)
- Species Name
- Species Code
- Abundance
- Biomass (kg)
- Length (cm)
- Weight (g)
- Life Stage
- Sample Date
- Gear Type

### 3. Taxonomy Module

**Purpose:** Manage taxonomic classification and species information.

**Features:**
- Browse species taxonomy
- Search by species name
- View hierarchical classification
- Conservation status
- Distribution information

**How to Use:**
1. Navigate to "Taxonomy" module
2. Use search bar to find species
3. View detailed taxonomic information
4. Upload taxonomy data via JSON

**Taxonomic Hierarchy:**
- Kingdom
- Phylum
- Class
- Order
- Family
- Genus
- Species

### 4. Otolith Morphology Module

**Purpose:** Manage otolith images and morphometric analysis.

**Features:**
- Upload otolith images
- View images with morphometric features
- AI-based classification
- Feature extraction
- Confidence scores

**How to Use:**
1. Navigate to "Otolith" module
2. Upload otolith images
3. View processed images with extracted features
4. Check AI classification results
5. Review morphometric measurements

**Features Extracted:**
- Length (mm)
- Width (mm)
- Area (mm²)
- Perimeter (mm)
- Circularity
- CNN Features

### 5. eDNA Module

**Purpose:** Manage environmental DNA sequences and species detection.

**Features:**
- Upload sequence files (FASTA/FASTQ)
- View detected species
- Confidence scores
- Link with locations
- Metadata management

**How to Use:**
1. Navigate to "eDNA" module
2. Upload sequence files
3. View detected species with confidence
4. Link with station data
5. Search by species

**Data Fields:**
- Sample ID
- Station ID
- Location
- Sample Date
- Sequence Type
- Detected Species
- Confidence Scores

### 6. Analytics Module

**Purpose:** AI-powered analytics and insights.

**Features:**
- Correlation analysis
- Species clustering
- Biodiversity risk prediction
- Interactive visualizations
- Exportable reports

**Analytics Types:**

**Correlation Analysis:**
- Analyze relationships between oceanographic parameters and fisheries metrics
- Pearson and Spearman correlations
- Statistical significance testing

**Species Clustering:**
- Group species by environmental preferences
- K-means clustering
- PCA visualization
- Cluster characteristics

**Biodiversity Risk Prediction:**
- Predict risk for specific locations
- Based on oceanographic conditions
- Risk level (Low/Medium/High)
- Recommendations

**How to Use:**
1. Navigate to "Analytics" module
2. Select analysis type
3. Configure parameters
4. Click "Analyze" or "Predict"
5. Review results and visualizations

## Data Upload

### CSV Upload (Oceanographic/Fisheries)

1. Prepare CSV file with required columns
2. Navigate to module
3. Click "Upload CSV" button
4. Select file
5. Review upload results

**CSV Format:**
- First row: Column headers
- Required columns vary by module
- Date format: YYYY-MM-DD
- Coordinates: Decimal degrees

### JSON Upload (Taxonomy)

1. Prepare JSON file with taxonomy data
2. Navigate to Taxonomy module
3. Use upload endpoint
4. Review imported records

**JSON Format:**
```json
{
  "species_name": "...",
  "kingdom": "...",
  "phylum": "...",
  ...
}
```

### Image Upload (Otolith)

1. Navigate to Otolith module
2. Click "Upload Image"
3. Enter specimen ID
4. Select image file
5. Optionally enter species name
6. Wait for processing

**Supported Formats:**
- JPEG/JPG
- PNG
- BMP

### Sequence Upload (eDNA)

1. Navigate to eDNA module
2. Click "Upload Sequence"
3. Enter sample ID
4. Select sequence file
5. Add location and date information
6. Submit

## Best Practices

### Data Entry
- Use consistent station IDs
- Verify coordinates accuracy
- Include complete metadata
- Use standardized species names

### Data Quality
- Validate data before upload
- Check for duplicate records
- Ensure proper date formats
- Verify coordinate ranges

### Security
- Use strong passwords
- Log out when finished
- Don't share credentials
- Report suspicious activity

### Performance
- Use filters to limit results
- Upload data in batches
- Clear filters when done
- Refresh browser if slow

## Troubleshooting

### Cannot Login
- Verify credentials
- Check account is active
- Contact administrator

### Data Not Loading
- Check internet connection
- Refresh page
- Clear browser cache
- Check backend status

### Upload Fails
- Verify file format
- Check file size limits
- Ensure required fields present
- Review error messages

### Charts Not Displaying
- Ensure data exists
- Check date ranges
- Verify filters applied
- Try different browser

## Support

For technical support:
1. Check documentation
2. Review error messages
3. Contact system administrator
4. Report bugs with details

## Keyboard Shortcuts

- `/` - Focus search
- `Esc` - Close modals
- `Enter` - Submit forms
- `Ctrl/Cmd + K` - Quick navigation

## Export and Reporting

Currently, data can be viewed and analyzed in the platform. Export functionality can be added for:
- CSV export
- PDF reports
- Excel files
- API access

Contact administrator for export requests.

