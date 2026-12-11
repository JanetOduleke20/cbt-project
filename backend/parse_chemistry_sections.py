import re

def parse_chemistry_sections(text):
    """Parse sections and topics from Chemistry PDF text."""
    lines = text.split('\n')
    sections = {}
    current_section = None
    current_section_num = None
    
    for i, line in enumerate(lines):
        line_stripped = line.strip()
        
        # Look for numbered sections (e.g., "1.", "2.", "15.")
        # Section pattern: number followed by period and space, then text
        section_match = re.match(r'^(\d+)\.\s+(.+?)(?:\s+)?$', line_stripped)
        
        if section_match:
            section_num = section_match.group(1)
            section_name = section_match.group(2).strip()
            
            # Clean up section names - only keep main title before any extra info
            # Remove page numbers or other artifacts
            if not any(keyword in section_name.lower() for keyword in ['page', 'chemistry', 'objectives', 'topics']):
                current_section_num = section_num
                current_section = section_name
                if current_section not in sections:
                    sections[current_section] = []
        
        # Look for subtopics under sections (a), (b), (c), etc.
        if current_section:
            # Pattern for (a), (b), (c), etc. followed by topic text
            subtopic_match = re.match(r'^\(([a-z])\)\s+(.+?)(?:\s*)?$', line_stripped)
            
            if subtopic_match:
                subtopic_text = subtopic_match.group(2).strip()
                
                # Clean up the subtopic text - remove trailing colons if present
                if subtopic_text.endswith(':'):
                    subtopic_text = subtopic_text[:-1].strip()
                
                # Add to current section if it's not already there
                if subtopic_text and subtopic_text not in sections[current_section]:
                    sections[current_section].append(subtopic_text)
    
    return sections

if __name__ == "__main__":
    # Read the extracted Chemistry text
    with open('chemistry_extracted_text.txt', 'r', encoding='utf-8') as f:
        text = f.read()
    
    # Parse sections and topics
    sections = parse_chemistry_sections(text)
    
    # Print in the requested format
    print("\n" + "="*80)
    print("CHEMISTRY SYLLABUS - SECTIONS AND TOPICS")
    print("="*80 + "\n")
    
    # Sort sections by their appearance (assuming they are in order)
    for section_name, topics in sections.items():
        print(f"{section_name}:")
        for topic in topics:
            print(f"- {topic}")
        print()  # Empty line between sections
    
    # Save to file
    with open('chemistry_sections_topics.txt', 'w', encoding='utf-8') as f:
        for section_name, topics in sections.items():
            f.write(f"{section_name}:\n")
            for topic in topics:
                f.write(f"- {topic}\n")
            f.write("\n")
    
    print("\nOutput saved to chemistry_sections_topics.txt")
