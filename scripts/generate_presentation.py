"""
Generates an executive-grade 16:9 PowerPoint presentation (.pptx)
for the Serverless Image Processing System based on user slide specs.
"""

import os
from pptx import Presentation
from pptx.util import Inches, Pt
from pptx.enum.text import PP_ALIGN
from pptx.dml.color import RGBColor
from pptx.enum.shapes import MSO_SHAPE

OUTPUT_DIRS = [
    os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "docs")),
    os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "presentation")),
]

for d in OUTPUT_DIRS:
    os.makedirs(d, exist_ok=True)

# Theme Colors (Apple-inspired sleek dark palette)
COLOR_BG = RGBColor(15, 17, 23)        # #0F1117 Deep dark
COLOR_CARD = RGBColor(24, 27, 36)      # #181B24 Card surface
COLOR_BORDER = RGBColor(42, 46, 58)    # #2A2E3A Subtle border
COLOR_TEXT_MAIN = RGBColor(255, 255, 255) # White
COLOR_TEXT_MUTED = RGBColor(140, 147, 160) # Muted gray
COLOR_BLUE = RGBColor(0, 113, 227)     # Apple Blue #0071E3
COLOR_GREEN = RGBColor(52, 199, 89)    # Emerald Green #34C759
COLOR_PURPLE = RGBColor(94, 92, 230)   # Indigo/Purple

FONT_MAIN = "Arial"

def create_slide_deck():
    prs = Presentation()
    # 16:9 Widescreen (13.333 x 7.5 inches)
    prs.slide_width = Inches(13.333)
    prs.slide_height = Inches(7.5)
    blank_layout = prs.slide_layouts[6]

    def set_slide_background(slide):
        bg = slide.shapes.add_shape(
            MSO_SHAPE.RECTANGLE, Inches(0), Inches(0), prs.slide_width, prs.slide_height
        )
        bg.fill.solid()
        bg.fill.fore_color.rgb = COLOR_BG
        bg.line.fill.background()
        return bg

    def add_header(slide, tag_text, title_text):
        box = slide.shapes.add_textbox(Inches(0.8), Inches(0.6), Inches(11.7), Inches(1.3))
        tf = box.text_frame
        tf.word_wrap = True
        tf.margin_left = tf.margin_top = tf.margin_right = tf.margin_bottom = 0

        p_tag = tf.paragraphs[0]
        p_tag.text = tag_text.upper()
        p_tag.font.name = FONT_MAIN
        p_tag.font.size = Pt(11)
        p_tag.font.bold = True
        p_tag.font.color.rgb = COLOR_BLUE
        p_tag.space_after = Pt(4)

        p_title = tf.add_paragraph()
        p_title.text = title_text
        p_title.font.name = FONT_MAIN
        p_title.font.size = Pt(24)
        p_title.font.bold = True
        p_title.font.color.rgb = COLOR_TEXT_MAIN

    # =========================================================================
    # SLIDE 1: TITLE SLIDE
    # =========================================================================
    s1 = prs.slides.add_slide(blank_layout)
    set_slide_background(s1)

    # Decorative blue accent bar
    accent = s1.shapes.add_shape(MSO_SHAPE.RECTANGLE, Inches(0.8), Inches(1.8), Inches(0.08), Inches(3.6))
    accent.fill.solid()
    accent.fill.fore_color.rgb = COLOR_BLUE
    accent.line.fill.background()

    tbox1 = s1.shapes.add_textbox(Inches(1.2), Inches(1.8), Inches(11.0), Inches(3.6))
    tf1 = tbox1.text_frame
    tf1.word_wrap = True
    tf1.margin_left = tf1.margin_top = tf1.margin_right = tf1.margin_bottom = 0

    p_pres = tf1.paragraphs[0]
    p_pres.text = "PRESENTED BY MADHU • EVENT-DRIVEN CLOUD ARCHITECTURE"
    p_pres.font.name = FONT_MAIN
    p_pres.font.size = Pt(12)
    p_pres.font.bold = True
    p_pres.font.color.rgb = COLOR_BLUE
    p_pres.space_after = Pt(16)

    p_main = tf1.add_paragraph()
    p_main.text = "SERVERLESS IMAGE\nPROCESSING SYSTEM"
    p_main.font.name = FONT_MAIN
    p_main.font.size = Pt(44)
    p_main.font.bold = True
    p_main.font.color.rgb = COLOR_TEXT_MAIN
    p_main.space_after = Pt(16)

    p_sub = tf1.add_paragraph()
    p_sub.text = "Automated resizing, compression, and format conversion without idle server infrastructure."
    p_sub.font.name = FONT_MAIN
    p_sub.font.size = Pt(15)
    p_sub.font.color.rgb = COLOR_TEXT_MUTED

    # Footer pill
    ft = s1.shapes.add_textbox(Inches(0.8), Inches(6.5), Inches(11.7), Inches(0.5))
    p_ft = ft.text_frame.paragraphs[0]
    p_ft.text = "Amazon S3 • AWS Lambda (Python 3.12 / Pillow) • DynamoDB • API Gateway • WebP"
    p_ft.font.size = Pt(11)
    p_ft.font.color.rgb = COLOR_TEXT_MUTED

    # =========================================================================
    # SLIDE 2: 01 / INFRASTRUCTURE SHIFT
    # =========================================================================
    s2 = prs.slides.add_slide(blank_layout)
    set_slide_background(s2)
    add_header(s2, "01 / INFRASTRUCTURE SHIFT", "WHY MOVE BEYOND ALWAYS-ON SERVERS?")

    # 2 Comparison Cards
    card_data = [
        ("01", "Eliminate Idle Overhead", "Pay strictly per millisecond of active compute.", "Zero cost when idle. Traditional EC2 instances run 24/7 paying for peak capacity regardless of traffic.", COLOR_BLUE),
        ("02", "Elastic Burst Concurrency", "Scale automatically from zero to thousands of uploads.", "Instant serverless parallelism. When 500 images are ingested simultaneously, 500 Lambda workers spin up in seconds.", COLOR_GREEN),
    ]

    for idx, (num, h1, h2, desc, col) in enumerate(card_data):
        left = Inches(0.8 + idx * 5.9)
        card = s2.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, left, Inches(2.3), Inches(5.6), Inches(4.2))
        card.fill.solid()
        card.fill.fore_color.rgb = COLOR_CARD
        card.line.color.rgb = COLOR_BORDER

        tb = s2.shapes.add_textbox(left + Inches(0.4), Inches(2.7), Inches(4.8), Inches(3.4))
        tf = tb.text_frame
        tf.word_wrap = True

        p0 = tf.paragraphs[0]
        p0.text = num
        p0.font.bold = True
        p0.font.size = Pt(28)
        p0.font.color.rgb = col
        p0.space_after = Pt(12)

        p1 = tf.add_paragraph()
        p1.text = h1
        p1.font.bold = True
        p1.font.size = Pt(18)
        p1.font.color.rgb = COLOR_TEXT_MAIN
        p1.space_after = Pt(8)

        p2 = tf.add_paragraph()
        p2.text = h2
        p2.font.bold = True
        p2.font.size = Pt(13)
        p2.font.color.rgb = col
        p2.space_after = Pt(12)

        p3 = tf.add_paragraph()
        p3.text = desc
        p3.font.size = Pt(12)
        p3.font.color.rgb = COLOR_TEXT_MUTED

    # =========================================================================
    # SLIDE 3: 02 / SYSTEM BLUEPRINT
    # =========================================================================
    s3 = prs.slides.add_slide(blank_layout)
    set_slide_background(s3)
    add_header(s3, "02 / SYSTEM BLUEPRINT", "EVENT-DRIVEN ARCHITECTURE BLUEPRINT")

    steps_data = [
        ("01", "Object Ingestion", "Store raw uploads in cloud object buckets via direct SigV4 presigned PUT URLs."),
        ("02", "Asynchronous Trigger", "Storage automatically dispatches an ObjectCreated event to serverless functions."),
        ("03", "Multi-Variant Output", "Delivers resized WebP assets (150px, 500px, 1200px) directly to destination storage."),
    ]

    for idx, (num, title, body) in enumerate(steps_data):
        left = Inches(0.8 + idx * 3.9)
        card = s3.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, left, Inches(2.4), Inches(3.7), Inches(4.0))
        card.fill.solid()
        card.fill.fore_color.rgb = COLOR_CARD
        card.line.color.rgb = COLOR_BORDER

        tb = s3.shapes.add_textbox(left + Inches(0.3), Inches(2.7), Inches(3.1), Inches(3.3))
        tf = tb.text_frame
        tf.word_wrap = True

        p0 = tf.paragraphs[0]
        p0.text = num
        p0.font.bold = True
        p0.font.size = Pt(28)
        p0.font.color.rgb = COLOR_BLUE
        p0.space_after = Pt(14)

        p1 = tf.add_paragraph()
        p1.text = title
        p1.font.bold = True
        p1.font.size = Pt(16)
        p1.font.color.rgb = COLOR_TEXT_MAIN
        p1.space_after = Pt(10)

        p2 = tf.add_paragraph()
        p2.text = body
        p2.font.size = Pt(12)
        p2.font.color.rgb = COLOR_TEXT_MUTED

    # =========================================================================
    # SLIDE 4: 03 / CLOUD STACK SELECTION
    # =========================================================================
    s4 = prs.slides.add_slide(blank_layout)
    set_slide_background(s4)
    add_header(s4, "03 / CLOUD STACK SELECTION", "MATCH CLOUD SERVICES TO NEEDS")

    rows = 4
    cols = 4
    left = Inches(0.8)
    top = Inches(2.4)
    width = Inches(11.7)
    height = Inches(4.2)

    table_shape = s4.shapes.add_table(rows, cols, left, top, width, height)
    tbl = table_shape.table

    table_data = [
        ["Layer", "AWS (This Project)", "Google Cloud", "Microsoft Azure"],
        ["Object Storage", "Amazon S3", "Cloud Storage (GCS)", "Azure Blob Storage"],
        ["Serverless Compute", "AWS Lambda (Python 3.12)", "Cloud Run Functions", "Azure Functions"],
        ["Event Notification", "S3 ObjectCreated", "Eventarc Finalized", "Event Grid BlobCreated"],
    ]

    for r_idx, row in enumerate(table_data):
        for c_idx, val in enumerate(row):
            cell = tbl.cell(r_idx, c_idx)
            cell.text = val
            cell.fill.solid()
            cell.fill.fore_color.rgb = COLOR_CARD if r_idx > 0 else RGBColor(32, 36, 48)
            p = cell.text_frame.paragraphs[0]
            p.alignment = PP_ALIGN.LEFT
            p.font.name = FONT_MAIN
            p.font.size = Pt(12)
            if r_idx == 0:
                p.font.bold = True
                p.font.color.rgb = COLOR_BLUE if c_idx == 1 else COLOR_TEXT_MAIN
            else:
                p.font.color.rgb = COLOR_BLUE if c_idx == 1 else COLOR_TEXT_MUTED
                if c_idx == 1:
                    p.font.bold = True

    # =========================================================================
    # SLIDE 5: 04 / PIPELINE EXECUTION
    # =========================================================================
    s5 = prs.slides.add_slide(blank_layout)
    set_slide_background(s5)
    add_header(s5, "04 / PIPELINE EXECUTION", "SEQUENCE TASKS & EVENT TRIGGERS")

    pipe_steps = [
        ("01 / UPLOAD", "Source Bucket", "Client puts raw image object via presigned S3 URL."),
        ("02 / NOTIFY", "Event Dispatch", "Storage triggers Lambda processor function asynchronously."),
        ("03 / PROCESS", "Pillow Resize", "Generates 150px, 500px, and 1200px WebP variants in memory."),
        ("04 / STORE", "Target Bucket", "Writes optimized files and updates DynamoDB state."),
    ]

    for idx, (step_tag, name, desc) in enumerate(pipe_steps):
        left = Inches(0.8 + idx * 2.95)
        card = s5.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, left, Inches(2.4), Inches(2.8), Inches(4.0))
        card.fill.solid()
        card.fill.fore_color.rgb = COLOR_CARD
        card.line.color.rgb = COLOR_BORDER

        tb = s5.shapes.add_textbox(left + Inches(0.25), Inches(2.7), Inches(2.3), Inches(3.3))
        tf = tb.text_frame
        tf.word_wrap = True

        p0 = tf.paragraphs[0]
        p0.text = step_tag
        p0.font.bold = True
        p0.font.size = Pt(11)
        p0.font.color.rgb = COLOR_BLUE
        p0.space_after = Pt(10)

        p1 = tf.add_paragraph()
        p1.text = name
        p1.font.bold = True
        p1.font.size = Pt(16)
        p1.font.color.rgb = COLOR_TEXT_MAIN
        p1.space_after = Pt(12)

        p2 = tf.add_paragraph()
        p2.text = desc
        p2.font.size = Pt(12)
        p2.font.color.rgb = COLOR_TEXT_MUTED

    # =========================================================================
    # SLIDE 6: 05 / QUALITY & TRANSFORMATION
    # =========================================================================
    s6 = prs.slides.add_slide(blank_layout)
    set_slide_background(s6)
    add_header(s6, "05 / QUALITY & TRANSFORMATION", "PRECISION IMAGE TRANSFORMATION")

    trans_data = [
        ("01", "EXIF Transpose", "Auto-corrects camera orientation tags so mobile portrait uploads are never rotated sideways."),
        ("02", "Lanczos Filtering", "High-order resampling algorithm preserving crisp edges and typographic fidelity during downscaling."),
        ("03", "WebP Encoding", "Shrinks payload size up to ~80% with full alpha channel support for modern responsive browsers."),
        ("04", "Output Tiers", "Generates Thumbnail (150×150 px), Medium (max 500×500 px), and Large (max 1200×1200 px)."),
    ]

    for idx, (num, title, body) in enumerate(trans_data):
        row = idx // 2
        col = idx % 2
        left = Inches(0.8 + col * 5.9)
        top = Inches(2.3 + row * 2.2)

        card = s6.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, left, top, Inches(5.6), Inches(1.95))
        card.fill.solid()
        card.fill.fore_color.rgb = COLOR_CARD
        card.line.color.rgb = COLOR_BORDER

        tb = s6.shapes.add_textbox(left + Inches(0.35), top + Inches(0.25), Inches(4.9), Inches(1.5))
        tf = tb.text_frame
        tf.word_wrap = True

        p0 = tf.paragraphs[0]
        p0.text = f"{num}  {title}"
        p0.font.bold = True
        p0.font.size = Pt(15)
        p0.font.color.rgb = COLOR_BLUE
        p0.space_after = Pt(4)

        p1 = tf.add_paragraph()
        p1.text = body
        p1.font.size = Pt(11)
        p1.font.color.rgb = COLOR_TEXT_MUTED

    # =========================================================================
    # SLIDE 7: 06 / GOVERNANCE & ISOLATION
    # =========================================================================
    s7 = prs.slides.add_slide(blank_layout)
    set_slide_background(s7)
    add_header(s7, "06 / GOVERNANCE & ISOLATION", "IAM POLICIES & LOOP PREVENTION")

    # Callout Banner
    banner = s7.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(0.8), Inches(2.2), Inches(11.7), Inches(0.9))
    banner.fill.solid()
    banner.fill.fore_color.rgb = RGBColor(32, 28, 18)
    banner.line.color.rgb = RGBColor(120, 95, 30)
    tb_b = s7.shapes.add_textbox(Inches(1.0), Inches(2.35), Inches(11.3), Inches(0.6))
    p_b = tb_b.text_frame.paragraphs[0]
    p_b.text = "⚠️ Strict prefix & bucket separation eliminates infinite recursive trigger loops."
    p_b.font.bold = True
    p_b.font.size = Pt(13)
    p_b.font.color.rgb = RGBColor(255, 195, 60)

    # 3 Isolation Columns
    iso_cols = [
        ("Source Bucket", "Read-Only IAM Permission", "Lambda execution role only possesses s3:GetObject scoped specifically to originals/* prefix."),
        ("Destination Folders", "Write-Only IAM Scope", "Outputs are written strictly to processed/ subfolders, which NEVER fire notification events."),
        ("Presigned URLs", "Zero Secret Exposure", "Client uploads directly using short-lived (15 min) SigV4 PUT URLs. No AWS keys in browser."),
    ]

    for idx, (title, sub, body) in enumerate(iso_cols):
        left = Inches(0.8 + idx * 3.9)
        card = s7.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, left, Inches(3.4), Inches(3.7), Inches(3.2))
        card.fill.solid()
        card.fill.fore_color.rgb = COLOR_CARD
        card.line.color.rgb = COLOR_BORDER

        tb = s7.shapes.add_textbox(left + Inches(0.3), Inches(3.6), Inches(3.1), Inches(2.7))
        tf = tb.text_frame
        tf.word_wrap = True

        p0 = tf.paragraphs[0]
        p0.text = title
        p0.font.bold = True
        p0.font.size = Pt(15)
        p0.font.color.rgb = COLOR_TEXT_MAIN
        p0.space_after = Pt(4)

        p1 = tf.add_paragraph()
        p1.text = sub
        p1.font.bold = True
        p1.font.size = Pt(11)
        p1.font.color.rgb = COLOR_BLUE
        p1.space_after = Pt(10)

        p2 = tf.add_paragraph()
        p2.text = body
        p2.font.size = Pt(11)
        p2.font.color.rgb = COLOR_TEXT_MUTED

    # =========================================================================
    # SLIDE 8: 07 / RESOURCE EFFICIENCY
    # =========================================================================
    s8 = prs.slides.add_slide(blank_layout)
    set_slide_background(s8)
    add_header(s8, "07 / RESOURCE EFFICIENCY", "REDUCE WASTE & SAVE COMPUTE")

    card8 = s8.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(0.8), Inches(2.4), Inches(11.7), Inches(4.2))
    card8.fill.solid()
    card8.fill.fore_color.rgb = COLOR_CARD
    card8.line.color.rgb = COLOR_BORDER

    tb8 = s8.shapes.add_textbox(Inches(1.5), Inches(3.0), Inches(10.3), Inches(3.0))
    tf8 = tb8.text_frame
    tf8.word_wrap = True

    p8_stat = tf8.paragraphs[0]
    p8_stat.text = "~70%"
    p8_stat.font.name = FONT_MAIN
    p8_stat.font.size = Pt(72)
    p8_stat.font.bold = True
    p8_stat.font.color.rgb = COLOR_GREEN
    p8_stat.space_after = Pt(12)

    p8_desc = tf8.add_paragraph()
    p8_desc.text = "Faster processing latency with 1024 MB RAM and ARM64 Graviton execution."
    p8_desc.font.name = FONT_MAIN
    p8_desc.font.size = Pt(22)
    p8_desc.font.bold = True
    p8_desc.font.color.rgb = COLOR_TEXT_MAIN
    p8_desc.space_after = Pt(10)

    p8_foot = tf8.add_paragraph()
    p8_foot.text = "AWS Lambda allocates CPU power proportionally to configured RAM. Right-sizing memory to 1024MB provides a dedicated vCPU core, speeding up Pillow image transforms and reducing net billable duration."
    p8_foot.font.size = Pt(13)
    p8_foot.font.color.rgb = COLOR_TEXT_MUTED

    # =========================================================================
    # SLIDE 9: 08 / PRODUCTION READINESS
    # =========================================================================
    s9 = prs.slides.add_slide(blank_layout)
    set_slide_background(s9)
    add_header(s9, "08 / PRODUCTION READINESS", "OPERATIONS & RELIABILITY CHECKLIST")

    readiness = [
        ("01", "IaC Templates", "Reproducible AWS SAM & CloudFormation stack deployment."),
        ("02", "Dead-Letter Queue", "Isolate corrupt image payloads safely via Amazon SQS DLQ."),
        ("03", "CDN Cache Headers", "Immutable 1-year public edge caching rules for WebP variants."),
        ("04", "CloudWatch Alarms", "Automated alerts on Lambda function throttles or execution errors."),
    ]

    for idx, (num, title, body) in enumerate(readiness):
        left = Inches(0.8 + idx * 2.95)
        card = s9.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, left, Inches(2.4), Inches(2.8), Inches(4.0))
        card.fill.solid()
        card.fill.fore_color.rgb = COLOR_CARD
        card.line.color.rgb = COLOR_BORDER

        tb = s9.shapes.add_textbox(left + Inches(0.25), Inches(2.7), Inches(2.3), Inches(3.3))
        tf = tb.text_frame
        tf.word_wrap = True

        p0 = tf.paragraphs[0]
        p0.text = num
        p0.font.bold = True
        p0.font.size = Pt(28)
        p0.font.color.rgb = COLOR_BLUE
        p0.space_after = Pt(12)

        p1 = tf.add_paragraph()
        p1.text = title
        p1.font.bold = True
        p1.font.size = Pt(16)
        p1.font.color.rgb = COLOR_TEXT_MAIN
        p1.space_after = Pt(10)

        p2 = tf.add_paragraph()
        p2.text = body
        p2.font.size = Pt(12)
        p2.font.color.rgb = COLOR_TEXT_MUTED

    # =========================================================================
    # SLIDE 10: SUMMARY & NEXT ACTIONS
    # =========================================================================
    s10 = prs.slides.add_slide(blank_layout)
    set_slide_background(s10)

    accent10 = s10.shapes.add_shape(MSO_SHAPE.RECTANGLE, Inches(0.8), Inches(1.8), Inches(0.08), Inches(3.6))
    accent10.fill.solid()
    accent10.fill.fore_color.rgb = COLOR_GREEN
    accent10.line.fill.background()

    tb10 = s10.shapes.add_textbox(Inches(1.2), Inches(1.8), Inches(11.0), Inches(3.6))
    tf10 = tb10.text_frame
    tf10.word_wrap = True
    tf10.margin_left = tf10.margin_top = tf10.margin_right = tf10.margin_bottom = 0

    p_s_tag = tf10.paragraphs[0]
    p_s_tag.text = "SNPSU • SUMMARY & NEXT ACTIONS"
    p_s_tag.font.name = FONT_MAIN
    p_s_tag.font.size = Pt(12)
    p_s_tag.font.bold = True
    p_s_tag.font.color.rgb = COLOR_GREEN
    p_s_tag.space_after = Pt(16)

    p_s_main = tf10.add_paragraph()
    p_s_main.text = "DEPLOY ZERO-SERVER\nMEDIA PIPELINES"
    p_s_main.font.name = FONT_MAIN
    p_s_main.font.size = Pt(40)
    p_s_main.font.bold = True
    p_s_main.font.color.rgb = COLOR_TEXT_MAIN
    p_s_main.space_after = Pt(16)

    p_s_sub = tf10.add_paragraph()
    p_s_sub.text = "Automate image transformations on demand with event-driven cloud storage and serverless functions."
    p_s_sub.font.name = FONT_MAIN
    p_s_sub.font.size = Pt(16)
    p_s_sub.font.color.rgb = COLOR_TEXT_MUTED

    # Attribution foot
    ft10 = s10.shapes.add_textbox(Inches(0.8), Inches(6.4), Inches(11.7), Inches(0.6))
    p_ft10 = ft10.text_frame.paragraphs[0]
    p_ft10.text = "Image Sources: Pexels (www.pexels.com) • Unsplash (unsplash.com) • CloudOptix Architecture"
    p_ft10.font.size = Pt(10)
    p_ft10.font.color.rgb = COLOR_TEXT_MUTED

    # Save to both locations
    pptx_path_docs = os.path.join(OUTPUT_DIRS[0], "Serverless-Image-Processing-System-Presentation.pptx")
    pptx_path_pres = os.path.join(OUTPUT_DIRS[1], "Serverless-Image-Processing-System-Presentation.pptx")
    
    prs.save(pptx_path_docs)
    prs.save(pptx_path_pres)

    print(f"Presentation generated successfully:")
    print(f" -> {pptx_path_docs}")
    print(f" -> {pptx_path_pres}")

if __name__ == "__main__":
    create_slide_deck()
