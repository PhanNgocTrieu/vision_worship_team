echo "Processing of Update Github"

git add .
if [ $1 ]; then
    git commit -m "$1"
else
    git commit -m "Update files for serve God"
fi
git push origin God

echo "Finished Process of Updated"
