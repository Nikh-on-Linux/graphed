// ---- Hoisted includes (collected from all nodes, duplicates removed) ----
#include <stack>
#include <string>
#include <filesystem>
#include <iostream>

// ---- Node: Stack Reference ----
#ifndef STACK_REFERENCE_H
#define STACK_REFERENCE_H

struct FolderInfo {
    std::string Foldername;
    std::string FolderPath;
    int Depth;
};

namespace StackReference {
    static std::stack<FolderInfo> stack;

    inline void Push(const std::string& folderName, const std::string& folderPath, int depth) {
        stack.push({folderName, folderPath, depth});
    }

    inline FolderInfo Pop() {
        FolderInfo fi = stack.top();
        stack.pop();
        return fi;
    }

    inline bool IsEmpty() {
        return stack.empty();
    }
}

#endif // STACK_REFERENCE_H

// ---- Node: main ----
extern std::string Scanner();
extern bool DepthFinder(const std::string& workingDir);
extern void CheckScan(bool scanOver);

int main() {
    std::string workingDir = Scanner();
    bool scanOver = DepthFinder(workingDir);
    CheckScan(scanOver);
    return 0;
}

// ---- Node: Scanner ----
std::string Scanner() {
    // Return the absolute path of the current working directory
    return std::filesystem::current_path().string();
}

// ---- Node: DepthFinder ----
bool DepthFinder(const std::string& workingDir) {
    namespace fs = std::filesystem;
    if (!fs::exists(workingDir) || !fs::is_directory(workingDir)) {
        return false;
    }

    using namespace StackReference;

    // Push the working directory itself (depth 0)
    Push(fs::path(workingDir).filename().string(), workingDir, 0);

    // Depth 1: immediate subdirectories
    for (const auto& entry1 : fs::directory_iterator(workingDir)) {
        if (!entry1.is_directory()) continue;
        std::string name1 = entry1.path().filename().string();
        std::string path1 = entry1.path().string();
        Push(name1, path1, 1);

        // Depth 2: subdirectories of the depth‑1 directories
        for (const auto& entry2 : fs::directory_iterator(entry1.path())) {
            if (!entry2.is_directory()) continue;
            std::string name2 = entry2.path().filename().string();
            std::string path2 = entry2.path().string();
            Push(name2, path2, 2);
        }
    }

    return true;
}

// ---- Node: CheckScan (branch) ----
extern void FileExtractor();

void CheckScan(bool scanOver) {
    if (scanOver) {
        FileExtractor();
    } else {
        std::cerr << "Scan over returned false. No folders processed." << std::endl;
    }
}

// ---- Node: FileExtractor ----
void FileExtractor() {
    using namespace StackReference;
    namespace fs = std::filesystem;

    while (!IsEmpty()) {
        FolderInfo fi = Pop();

        // Build indentation for the folder
        std::string folderIndent;
        for (int i = 0; i < fi.Depth; ++i) {
            folderIndent += "|    ";
        }

        // Print folder name
        std::cout << folderIndent << fi.Foldername << std::endl;

        // Indentation for files (one level deeper)
        std::string fileIndent = folderIndent + "|    ";

        try {
            for (const auto& entry : fs::directory_iterator(fi.FolderPath)) {
                if (fs::is_regular_file(entry.status())) {
                    std::cout << fileIndent << entry.path().filename().string() << std::endl;
                }
            }
        } catch (const fs::filesystem_error& e) {
            std::cerr << "Error accessing " << fi.FolderPath << ": " << e.what() << std::endl;
        }
    }
}
