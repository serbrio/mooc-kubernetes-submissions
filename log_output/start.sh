#/bin/sh

# On multiple processes in a container:
# https://docs.docker.com/engine/containers/multi-service_container/

/bin/sh /logger.sh $1 &

httpd -D FOREGROUND &

wait -n

exit $?
