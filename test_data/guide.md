# 📊 IRIS-RWE Clinical Test Data Guide

To test the full capabilities of the IRIS-RWE Clinical AI platform, use the following pre-seeded patients and synthetic medical images.

## 👥 Pre-Seeded Patients
The database has been initialized with two distinct longitudinal cases:

| Patient ID | Name | Diagnosis | Risk Profile | Genomic Markers |
|------------|------|-----------|--------------|-----------------|
| **1** | John Doe | nAMD (Chronic) | **High** | CFH Risk, ARMS2 High Risk |
| **2** | Sarah Smith | nAMD (Early) | **Low** | Normal / Non-Risk |

---

## 🖼️ Synthetic Test Images
I have generated clinical-grade synthetic images located in: `test_data/images/`

### 🧧 High-Risk Scenario (John Doe)
- **OCT Image**: `test_data/images/oct_high.png` (Shows subretinal fluid & cysts)
- **Fundus Image**: `test_data/images/fundus_namd.png` (Shows hemorrhage)
- **Test Steps**:
    1. Go to **Progression Analysis**.
    2. Enter Patient ID: **1**.
    3. Upload the high-risk images.
    4. Click **Multimodal AI Inference**.
    5. **Observe**: High risk score (>80%), short injection interval (4-6 weeks), and suspected tachyphylaxis alert.

### 🧪 Stable Scenario (Sarah Smith)
- **OCT Image**: `test_data/images/oct_stable.png` (Shows dry, healthy retina)
- **Fundus Image**: `test_data/images/fundus_normal.png` (Shows clear macula)
- **Test Steps**:
    1. Enter Patient ID: **2**.
    2. Upload the stable images.
    3. Click **Multimodal AI Inference**.
    4. **Observe**: Low risk score (<20%) and extended injection interval (10-12 weeks).

---

## 🔗 Deep Feature Testing

### 🕹️ 4D Temporal Time Machine
On the **Progression Analysis** page, after running an inference, use the **Longitudinal Forecast** slider.
- **Action**: Scrub the slider to see the 3D model morph.
- **Validation**: For high-risk patients, you will see the 3D fluid pockets physically grow or shrink based on the AI's temporal prediction.

### 🧬 Multi-Omics
Check the **Genomic Profile** section in the right sidebar. 
- **Validation**: Notice how John Doe's High-Risk alleles influence the AI's aggressive treatment recommendation compared to clinical data alone.

### 🛡️ Verifiable AI
Click the **Verifiable AI** tab or the "Lock" icon next to the prediction score.
- **Validation**: View the cryptographic ZK-Proof receipt and the SHA-256 integrity hash confirming the inference was signed by the IRIS Engine.

### 📄 Clinical AI Report
Click **Generate Clinical Report** (PDF) at the bottom of the analysis page.
- **Validation**: Download the futuristic PDF artifact containing all analysis results, SHAP charts, and screenshots.

---

**Happy Testing!** 🚀
