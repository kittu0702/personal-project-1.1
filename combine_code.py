import os

def folder_to_txt(folder_path, output_file, include_subfolders=True):
    with open(output_file, 'w', encoding='utf-8') as outfile:
        for root, dirs, files in os.walk(folder_path):
            for file in files:
                # You can adjust which file types to include:
                if not file.lower().endswith(('.py', '.js', '.html', '.css', '.ts', '.jsx', '.json', '.txt')):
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

    print(f"✅ Combined all code files into: {output_file}")

# 👉 Change this to your actual folder path:
folder_path = r"C:\Users\korad\CascadeProjects\personal-website"
output_file = r"C:\Users\korad\CascadeProjects\personal-website\combined_code.txt"

folder_to_txt(folder_path, output_file)
