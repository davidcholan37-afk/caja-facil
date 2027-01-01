cd /home/claude/work/vel
for c in "1024 768 0 vit" "1366 768 0 vit" "1366 768 1 vit" "390 844 0 vit" "390 844 1 vit" "1024 768 0 scan" "1366 768 0 tiles" "1024 768 1 tiles" "1920 1080 0 vit" "800 600 0 vit"; do sh csrun27.sh "$c"; done
echo FIN
