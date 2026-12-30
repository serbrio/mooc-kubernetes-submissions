# The project app

Recreate cluster (in case it was deleted):
> k3d cluster create --port 8082:30080@agent:0 -p 8081:80@loadbalancer --agents 2

Build images of image-finder, image-response and random-link-setter containers:
> docker build -t image-response-app:v0.1 image-response/ \
> docker build -t image-finder-app:v0.1 image-finder/ \
> docker build -t random-link-setter:v1 random-link-setter/

Import local images to be able to use it locally:
> k3d image import image-response-app:v0.1 \
> k3d image import image-finder-app:v0.1 \
> k3d image import random-link-setter:v1

Apply (create) configmap:
> kubectl apply -f manifests/configmap-todo.yaml

Deploy application:
> kubectl apply -f manifests/deployment-persistent.yaml

Deploy cronjob:
> kubectl apply -f manifests/cronjob-new-todo.yaml

Access todo app via http://localhost:8081

Check cronjobs and jobs:
> kubectl get cronjobs \
> kubectl get jobs

Check logs:
> kubectl logs todo-dep-... image-finder \
> kubectl logs todo-dep-... image-response \
> kubectl logs todo-backend-dep-...

Execute commands in containers:
> kubectl exec todo-dep-... -c image-response -- printenv \
> kubectl exec todo-dep-... -c image-response -- nslookup todo-backend-svc

Check persistent volume files:
> docker exec k3d-k3s-default-agent-0 ls /tmp/kube/ \
> docker exec k3d-k3s-default-agent-0 cat /tmp/kube/start_time.txt

How to deploy todo-backend app, see the following [readme](../todo_backend/README.md).

### Might be useful

Delete persistent volume claims of other apps using the same pv:
> kubectl delete pvc log-output-claim

Delete and redeploy old persistent volume (might be usefull for rebound)
(PV is needed for communication between image-finder and image-response, 
communication between todo and todo-backend is through HTTP though)::
> kubectl delete pv example-pv \
> kubectl apply -f ../cluster-administration/persistentvolume.yaml

Alternatively for persistent volume rebound, delete the entire "claimRef" block:
> kubectl edit pv example-pv

Delete log-output-app's ingress, so that there is no interference:
> kubectl delete ingress log-output-ingress

Deploy application
(with persistent volume for communication between image-finder and image-response):
> kubectl apply -f manifests/deployment-persistent.yaml

Deploy service:
> kubectl apply -f manifests/service.yaml

Deploy persistent volume claim:
> kubectl apply -f manifests/persistentvolumeclaim.yaml

Deploy ingress for the project (todo app):
> kubectl apply -f manifests/ingress.yaml

---
***Note.***

In ingress, for the same host we use *pathType* of the same kind (both *Prefix* or both *Exact*), \
so that ingress passes requests to different services according to the path.

So that the following configuration:
```
      paths:
      - path: /
        pathType: Prefix
        backend:
          service:
            name: todo-svc
            port:
              number: 2345
      - path: /todos
        pathType: Prefix
        backend:
          service:
            name: todo-backend-svc
            port:
              number: 2345
```
passes requests like so:
```
 /           -> todo-svc
 /any        -> todo-svc
 /any/any    -> todo-svc
 /todos      -> todo-backend-svc
 /todosANY   -> 404
 /todos/some -> 404
```

Configuration shown below seems to not work the same way, though should according to the [documentation](https://kubernetes.io/docs/concepts/services-networking/ingress/#multiple-matches).


```
      paths:
      - path: /
        pathType: Prefix
        backend:
          service:
            name: todo-svc
            port:
              number: 2345
      - path: /todos
        pathType: Exact
        backend:
          service:
            name: todo-backend-svc
            port:
              number: 2345
```