# કુટુંબ વૃક્ષ (Family Tree) - Feature Overview

## Concept
A dynamic, interactive family tree builder where logged-in users can create and manage their family genealogy with simple, non-mandatory fields. This encourages community engagement and helps users discover connections within the Prajapati Samaj.

## Core Features

### 1. Simple Data Collection
**Basic Fields (Non-mandatory):**
- Name (નામ)
- Village/Location (ગામ/સ્થળ)
- Relationship (સંબંધ) - Father, Mother, Grandfather, etc.
- Birth Year (જન્મ વર્ષ) - Optional
- Status (સ્થિતિ) - Living/Deceased - Optional

### 2. Family Relationship Types
**Supported Relations:**
- Parents: Father (પિતા), Mother (માતા)
- Grandparents: Grandfather (દાદા/નાના), Grandmother (દાદી/નાની)
- Great-Grandparents: (પરદાદા/પરનાના)
- Siblings: Brother (ભાઈ), Sister (બહેન)
- Spouse: Husband (પતિ), Wife (પત્ની)
- Children: Son (પુત્ર), Daughter (પુત્રી)
- Extended: Uncle (કાકા/મામા), Aunt (કાકી/મામી), Cousin (કઝિન)

### 3. User Experience Flow

#### Step 1: Initial Setup
- User clicks "કુટુંબ વૃક્ષ બનાવો" (Create Family Tree)
- Starts with their own profile as root node
- Simple form to add first family member

#### Step 2: Adding Family Members
- Click "+" button on any existing member
- Select relationship type from dropdown
- Fill basic details in popup form
- Save and see immediate visual update

#### Step 3: Tree Visualization
- Interactive tree layout (expandable branches)
- Click any member to view/edit details
- Color coding for generations
- Search within family tree

## Technical Structure

### Database Schema
```sql
family_members table:
- id (Primary Key)
- user_id (Foreign Key - tree owner)
- name (VARCHAR)
- village_location (VARCHAR)
- relationship_type (ENUM)
- birth_year (INT, Optional)
- status (ENUM: living/deceased, Optional)
- parent_member_id (Self-referencing FK)
- created_at, updated_at
```

### Page Layout
```
Header: "મારું કુટુંબ વૃક્ષ" (My Family Tree)
├── Controls Panel
│   ├── Add Member Button
│   ├── Search Bar
│   └── View Options (Compact/Detailed)
├── Tree Visualization Area
│   ├── Root Node (User)
│   ├── Parent Branches
│   ├── Sibling Nodes
│   └── Children Branches
└── Member Details Panel (Side/Modal)
    ├── Edit Form
    └── Connection History
```

## Benefits for User Engagement

### 1. Discovery Features
- **સમાન ગામ (Same Village)**: Find other users from same villages
- **કુટુંબ જોડાણ (Family Connections)**: Discover distant relatives
- **સમુદાય નકશો (Community Map)**: Village-wise family distribution

### 2. Gamification Elements
- **વૃક્ષ પૂર્ણતા (Tree Completion)**: Progress bar for family tree completeness
- **ગામ એમ્બેસેડર (Village Ambassador)**: Badge for most complete village history
- **પેઢી ચેમ્પિયન (Generation Champion)**: Badge for deepest family tree

### 3. Social Features
- **કુટુંબ વાસ્તા (Family Stories)**: Share memories about family members
- **ગામ ઇતિહાસ (Village History)**: Contribute to collective village heritage
- **ફોટો શેરિંગ (Photo Sharing)**: Add family photos to tree nodes

### 4. Interactive Visual Features
- **કુટુંબ વૃક્ષ ડાઉનલોડ (Family Tree Download)**: Generate beautiful family tree images
- **સોશિયલ મીડિયા શેરિંગ (Social Media Sharing)**: Share tree designs on WhatsApp, Facebook, Instagram
- **કસ્ટમ ડિઝાઇન થીમ્સ (Custom Design Themes)**: Multiple visual styles (Traditional, Modern, Artistic)
- **ઇન્ટરેક્ટિવ એક્સપોર્ટ (Interactive Export)**: Generate PDFs, high-resolution images, printable formats

## Implementation Phases

### Phase 1: Basic Tree Builder (2-3 weeks)
- Simple add/edit member functionality
- Basic tree visualization
- User's own family tree only

### Phase 2: Community Features (4-6 weeks)
- Village-based connections
- Search across community trees
- Family connection suggestions

### Phase 3: Advanced Features (6-8 weeks)
- Photo integration
- Story sharing
- Historical timeline view
- **Interactive tree export and sharing system**
- **Multiple design themes and templates**
- **Social media integration with branded watermarks**
- **High-resolution image generation (PNG/JPEG)**
- **PDF export with family details**
- **Printable family tree layouts**

## Sample User Journey

1. **Login** → Navigate to "કુટુંબ વૃક્ષ" section
2. **Start** → "તમારા પિતાનું નામ ઉમેરો" (Add your father's name)
3. **Fill Form**:
   - Name: "રમેશભાઈ પટેલ"
   - Village: "બોરસદ, આણંદ"
   - Relationship: "પિતા"
4. **Save** → Tree updates with new node
5. **Continue** → Add mother, grandparents, siblings
6. **Discover** → System suggests: "બોરસદ ગામમાં 15 અન્ય કુટુંબો મળ્યા"
7. **Connect** → View and connect with related families

## Privacy & Settings
- **Visibility Control**: Public/Private/Friends Only
- **Data Sharing**: Control what information is searchable
- **Connection Approval**: Accept/decline family connection requests
- **Profile Linking**: Option to link family members to their matrimonial profiles

This feature creates a compelling reason for users to spend time on the platform while building valuable community connections and preserving family heritage.