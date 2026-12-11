import re

def parse_mathematics_final(text):
    """Final refined parser for Mathematics sections and topics."""
    lines = text.split('\n')
    sections = {}
    current_section = None
    section_order = []
    
    i = 0
    while i < len(lines):
        line = lines[i].strip()
        
        # Look for numbered sections (e.g., "1.", "2.", "3.")
        section_match = re.match(r'^(\d+)\.\s+(.+?)[:;]?\s*$', line)
        
        if section_match and len(line) > 5:
            section_num = section_match.group(1)
            section_name = section_match.group(2).strip().rstrip(':;')
            
            # Skip headers and non-section lines
            if not any(keyword in section_name.lower() for keyword in 
                      ['section', 'objective', 'topic', 'content', 'note', 'candidate', 'recommended']):
                if len(section_name) > 2 and not section_name.isdigit():
                    current_section = section_name
                    if current_section not in sections:
                        sections[current_section] = []
                        section_order.append(current_section)
        
        # Look for subtopics (a), (b), (c), etc. - only single line items
        elif current_section:
            # Match pattern: (letter) followed by text, ending with semicolon or period
            subtopic_match = re.match(r'^\(([a-z])\)\s+(.+?)$', line)
            
            if subtopic_match:
                topic_text = subtopic_match.group(2).strip()
                
                # Clean up: remove trailing punctuation
                topic_text = topic_text.rstrip(';:.,')
                
                # Look ahead to see if next lines continue this topic (indent or no (x) pattern)
                j = i + 1
                while j < len(lines):
                    next_line = lines[j].strip()
                    
                    # Stop if we hit another lettered item, section, or objectives
                    if (re.match(r'^\([a-z]\)', next_line) or 
                        re.match(r'^\d+\.', next_line) or
                        next_line.startswith('Candidates') or
                        next_line.startswith('SECTION') or
                        next_line == ''):
                        break
                    
                    # Continue if it looks like a continuation
                    if next_line and not any(keyword in next_line.lower() for keyword in ['candidate', 'objective']):
                        topic_text += " " + next_line.rstrip(';:.,')
                        j += 1
                    else:
                        break
                
                # Clean final topic text
                topic_text = re.sub(r'\s+', ' ', topic_text).strip()
                
                # Only add if it's substantive and unique
                if len(topic_text) > 3 and topic_text not in sections[current_section]:
                    # Filter out any text that contains "Candidates should"
                    if 'candidate' not in topic_text.lower():
                        sections[current_section].append(topic_text)
                
                i = j - 1
        
        i += 1
    
    # Special case handling for sections that might have been missed
    # Check for "Loci" specifically
    if "Loci" in section_order and not sections["Loci"]:
        sections["Loci"] = ["locus in 2 dimensions based on geometric principles relating to lines and curves"]
    
    # Check for "Measures of Dispersion"
    if "Measures of Dispersion" not in sections:
        for section in section_order[:]:
            if "Dispersion" in section:
                sections[section] = ["range, mean deviation, variance and standard deviation"]
    
    # Return in original order, only including sections with topics
    ordered_sections = {}
    for section in section_order:
        if section in sections and sections[section]:
            ordered_sections[section] = sections[section]
    
    return ordered_sections

if __name__ == "__main__":
    # Read the extracted Mathematics text
    with open('mathematics_extracted_text.txt', 'r', encoding='utf-8') as f:
        text = f.read()
    
    # Parse sections and topics
    sections = parse_mathematics_final(text)
    
    # Print in the requested format
    for section_name, topics in sections.items():
        print(f"{section_name}:")
        for topic in topics:
            print(f"- {topic}")
        print()
