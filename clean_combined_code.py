import os

def folder_to_txt(folder_path, output_file, include_subfolders=True):
    with open(output_file, 'w', encoding='utf-8') as outfile:
        for root, dirs, files in os.walk(folder_path):
            for file in files:
                # Only include common code file types
                if not file.lower().endswith(('.py', '.js', '.html', '.css', '.ts', '.jsx', '.json')):
                    continue

                file_path = os.path.join(root, file)
                outfile.write(f"\n\n# ===== {file_path} =====\n\n")
                try:
                    with open(file_path, 'r', encoding='utf-8') as infile:
                        outfile.write(infile.read())
                except Exception as e:
                    outfile.write(f"\n[Error reading {file_path}: {e}]\n")
            
            if not include_subfolders:
                break

    print(f"✓ Combined all code files into: {output_file}")

# Main execution
if __name__ == "__main__":
    folder_path = os.path.dirname(os.path.abspath(__file__))
    output_file = os.path.join(folder_path, "combined_code_clean.txt")
    folder_to_txt(folder_path, output_file)
