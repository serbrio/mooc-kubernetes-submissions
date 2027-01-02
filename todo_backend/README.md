# Todo-backend

Recreate cluster (in case it was deleted):
> k3d cluster create --port 8082:30080@agent:0 -p 8081:80@loadbalancer --agents 2

Build image:
> docker build -t todo-backend:v1 .

Import local image to be able to use it locally:
> k3d image import todo-backend:v1

Reapply (recreate) configmap, if not yet created \
(which is shared with the project todo-app and has been changed):
> kubectl apply -f ../the_project/manifests/configmap-todo.yaml

Deploy statefulset and service for postgres container/pod:
> kubectl apply -f manifests/statefulset-postgresql.yaml

Deploy todo-backend application and service, if not yet deployed:
> kubectl apply -f manifests/deployment.yaml \
> kubectl apply -f manifests/service.yaml

If todo-backend application and service have been deployed before image update, \
restart deployment, so that newly created image is used:
> kubectl rollout restart deployment todo-backend-dep

Deploy ingress, if not yet deployed (which is shared with the project todo-app):
> kubectl apply -f ../the_project/manifests/ingress.yaml

Access todo-backend via http://localhost:8081/todos \
Access the project todo app via http://localhost:8081/

Check logs:
> kubectl logs todo-backend-dep-...

Execute commands in containers:
> kubectl exec todo-backend-dep-... -- printenv

Check persistent volume files (that todo-backend does not write/update any):
> docker exec k3d-k3s-default-agent-0 ls /tmp/kube/

Check postgres DB \
(that todo-backend app gets todos from and saves them into DB when requested):
> kubectl run -it --rm --restart=Never --image postgres psql-for-debugging sh \
> psql -U postgres postgres://psql-svc (password: example) \
> SELECT * FROM todos;

How to deploy todo application, see the following [readme](../the_project/README.md). \
How to deploy grafana monitoring in cluster, see the following [readme](../cluster-administration/README-MONITORING.md)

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