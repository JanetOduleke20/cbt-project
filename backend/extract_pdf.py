import sys
import re

try:
    import PyPDF2
except ImportError:
    print("PyPDF2 not installed. Installing...")
    import subprocess
    subprocess.check_call([sys.executable, "-m", "pip", "install", "PyPDF2"])
    import PyPDF2

def extract_text_from_pdf(pdf_path):
    """Extract all text from a PDF file."""
    text = ""
    try:
        with open(pdf_path, 'rb') as file:
            pdf_reader = PyPDF2.PdfReader(file)
            num_pages = len(pdf_reader.pages)
            
            for page_num in range(num_pages):
                page = pdf_reader.pages[page_num]
                text += page.extract_text() + "\n"
        
        return text
    except Exception as e:
        print(f"Error reading PDF: {e}")
        return None

def parse_sections_and_topics(text):
    """Parse sections and topics from extracted text."""
    lines = text.split('\n')
    sections = {}
    current_section = None
    
    for i, line in enumerate(lines):
        line = line.strip()
        
        # Look for numbered sections (e.g., "1. ", "26. ", "27. ")
        # Pattern: number followed by period and space, then text
        section_match = re.match(r'^(\d+)\.\s+(.+)', line)
        
        if section_match:
            section_num = section_match.group(1)
            section_name = section_match.group(2).strip()
            
            # Clean up section name - remove extra info like (a), (b), etc.
            # Keep the full name for now
            current_section = f"{section_num}. {section_name}"
            
            if current_section not in sections:
                sections[current_section] = []
    
    return sections

if __name__ == "__main__":
    pdf_path = r"c:\Users\HomePC\Downloads\Physics-1.pdf"
    
    print("Extracting text from PDF...")
    text = extract_text_from_pdf(pdf_path)
    
    if text:
        # Save full text to file for reference
        with open('full_extracted_text.txt', 'w', encoding='utf-8') as f:
            f.write(text)
        print("Full text saved to full_extracted_text.txt")
        
        # Print first 10000 characters to see the structure
        print("\n" + "="*80)
        print("SAMPLE FROM BEGINNING OF DOCUMENT:")
        print("="*80 + "\n")
        print(text[:15000])
    else:
        print("Failed to extract text from PDF.")
