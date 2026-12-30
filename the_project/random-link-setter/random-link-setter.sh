#!/usr/bin/env sh
set -e

if [ $BACKEND_SVC_HOST ] && [ $BACKEND_SVC_PORT ] && [ $BACKEND_PATH ]
then
  link=$(curl -s -w '%{redirect_url}\n' https://en.wikipedia.org/wiki/Special:Random)
  curl -s --data-urlencode todo="Read $link" $BACKEND_SVC_HOST:$BACKEND_SVC_PORT$BACKEND_PATH
  # curl -F ‘data=@/usr/src/app/backup.sql’ https://somewhere
fi