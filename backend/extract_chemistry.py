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

if __name__ == "__main__":
    pdf_path = r"c:\Users\HomePC\Downloads\Chemistry.pdf"
    
    print("Extracting text from Chemistry PDF...")
    text = extract_text_from_pdf(pdf_path)
    
    if text:
        # Save full text to file for reference
        with open('chemistry_extracted_text.txt', 'w', encoding='utf-8') as f:
            f.write(text)
        print("Full text saved to chemistry_extracted_text.txt")
        print(f"\nTotal characters extracted: {len(text)}")
    else:
        print("Failed to extract text from PDF.")
