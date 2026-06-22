import os
import requests
import xml.etree.ElementTree as ET
from bs4 import BeautifulSoup
from flask import Flask, jsonify, render_template

app = Flask(__name__)

FEED_URL = "https://docs.cloud.google.com/feeds/bigquery-release-notes.xml"

def fetch_and_parse_feed():
    try:
        response = requests.get(FEED_URL, timeout=10)
        response.raise_for_status()
        xml_data = response.content
    except Exception as e:
        print(f"Error fetching feed: {e}")
        return []

    try:
        # Atom feed namespace
        namespaces = {'atom': 'http://www.w3.org/2005/Atom'}
        root = ET.fromstring(xml_data)
        
        updates = []
        entry_index = 0
        
        for entry in root.findall('atom:entry', namespaces):
            title_elem = entry.find('atom:title', namespaces)
            date_str = title_elem.text if title_elem is not None else "Unknown Date"
            
            link_elem = entry.find('atom:link[@rel="alternate"]', namespaces)
            if link_elem is None:
                link_elem = entry.find('atom:link', namespaces)
            link_url = link_elem.attrib.get('href', '') if link_elem is not None else ''
            
            content_elem = entry.find('atom:content', namespaces)
            if content_elem is None or content_elem.text is None:
                continue
                
            content_html = content_elem.text
            soup = BeautifulSoup(content_html, 'html.parser')
            
            current_type = None
            current_content_nodes = []
            sub_index = 0
            
            # Helper to save an update
            def save_update(type_name, nodes, s_idx):
                if not nodes:
                    return
                # Reconstruct HTML and extract clean text
                html_str = "".join(str(node) for node in nodes)
                text_content = "".join(node.get_text() for node in nodes if hasattr(node, 'get_text')).strip()
                
                # Clean up multiple spaces/newlines
                text_content = " ".join(text_content.split())
                
                # Clean up type name
                type_display = type_name.strip() if type_name else "Update"
                
                updates.append({
                    'id': f"bq-{entry_index}-{s_idx}",
                    'date': date_str,
                    'link': link_url,
                    'type': type_display,
                    'html': html_str,
                    'text': text_content
                })
            
            # Iterate through children to split by <h3> (type headers)
            for child in soup.children:
                if child.name == 'h3':
                    # Save preceding update if exists
                    if current_content_nodes:
                        save_update(current_type, current_content_nodes, sub_index)
                        sub_index += 1
                        current_content_nodes = []
                    current_type = child.get_text()
                elif child.name:
                    current_content_nodes.append(child)
            
            # Save the final update for this entry
            if current_content_nodes or current_type:
                save_update(current_type, current_content_nodes, sub_index)
                
            entry_index += 1
            
        return updates
    except Exception as e:
        print(f"Error parsing feed: {e}")
        return []

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/api/releases')
def get_releases():
    releases = fetch_and_parse_feed()
    return jsonify({
        'status': 'success',
        'count': len(releases),
        'releases': releases
    })

if __name__ == '__main__':
    # Use environment port or default to 5000
    port = int(os.environ.get('PORT', 5000))
    app.run(host='0.0.0.0', port=port, debug=True)
