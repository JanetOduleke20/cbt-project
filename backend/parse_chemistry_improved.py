import re

def parse_chemistry_sections_improved(text):
    """Parse sections and topics from Chemistry PDF text with improved logic."""
    lines = text.split('\n')
    sections = []
    current_section = None
    current_topics = []
    
    in_detailed_syllabus = False
    
    for i, line in enumerate(lines):
        line_stripped = line.strip()
        
        # Start capturing after "DETAILED SYLLABUS"
        if 'DETAILED SYLLABUS' in line_stripped:
            in_detailed_syllabus = True
            continue
        
        # Stop at recommended texts
        if 'RECOMMENDED TEXTS' in line_stripped:
            break
        
        if not in_detailed_syllabus:
            continue
        
        # Look for numbered sections in format "1. Section Name" or "15. Section Name"
        section_match = re.match(r'^(\d{1,2})\.\s+(.+?)$', line_stripped)
        
        if section_match and not line_stripped.lower().startswith(('(', 'page', 'chemistry', 'candidate')):
            # Save previous section if exists
            if current_section and current_topics:
                sections.append((current_section, current_topics))
            
            section_num = section_match.group(1)
            section_name = section_match.group(2).strip()
            
            # Clean section name - remove any trailing punctuation or artifacts
            section_name = re.sub(r'\s+', ' ', section_name)  # normalize whitespace
            
            current_section = section_name
            current_topics = []
            continue
        
        # Look for subtopics: (a), (b), (c), etc.
        if current_section:
            subtopic_match = re.match(r'^\(([a-z])\)\s+(.+?)$', line_stripped)
            
            if subtopic_match:
                letter = subtopic_match.group(1)
                topic_text = subtopic_match.group(2).strip()
                
                # Clean the topic - remove trailing colon and normalize spaces
                topic_text = re.sub(r':$', '', topic_text)
                topic_text = re.sub(r'\s+', ' ', topic_text)
                
                # Only add if it's actual content (not objectives or candidates instructions)
                if (not topic_text.lower().startswith(('candidates', 'identify', 'distinguish', 
                                                       'determine', 'specify', 'relate', 'compare',
                                                       'deduce', 'perform', 'classify', 'interpret'))
                    and len(topic_text) > 5
                    and letter == 'a' or current_topics):  # Start with (a) or continue if we have topics
                    current_topics.append(topic_text)
    
    # Add the last section
    if current_section and current_topics:
        sections.append((current_section, current_topics))
    
    return sections

if __name__ == "__main__":
    # Read the extracted Chemistry text
    with open('chemistry_extracted_text.txt', 'r', encoding='utf-8') as f:
        text = f.read()
    
    # Parse sections and topics
    sections = parse_chemistry_sections_improved(text)
    
    # Print in the requested format
    output = []
    output.append("="*80)
    output.append("CHEMISTRY SYLLABUS - SECTIONS AND TOPICS")
    output.append("="*80)
    output.append("")
    
    for section_name, topics in sections:
        output.append(f"{section_name}:")
        for topic in topics:
            output.append(f"- {topic}")
        output.append("")  # Empty line between sections
    
    # Print to console
    for line in output:
        print(line)
    
    # Save to file
    with open('chemistry_sections_topics.txt', 'w', encoding='utf-8') as f:
        for line in output:
            f.write(line + '\n')
    
    print("\nOutput saved to chemistry_sections_topics.txt")
    print(f"Total sections found: {len(sections)}")
