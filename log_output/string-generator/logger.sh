#!/bin/sh

string_generator () {
  local string
  string="$(tr -dc [:lower:][:digit:] < /dev/urandom | head -c $1)"
  echo $string
}

uuid_generator () {
  local uuid=''
  for arg in $@; do
    uuid=${uuid}-$(string_generator $arg)
  done
  result=$(echo $uuid | cut -c 2-)
  echo $result
}

UUID="$(uuid_generator 8 4 4 4 12)"

logger () {
  while true; do
    log_output="$(date -I'seconds'): $UUID"
    echo $log_output # log to stdout
    echo -n $log_output > $1 # save log to file
    sleep 5;
  done
}

logger $1  
