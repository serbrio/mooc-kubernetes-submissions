# The project app

Build image:
> docker build -t todo-app:v0.3 .

Import local image to be able to use it locally:
> k3d image import todo-app:v0.3

Deploy application:
> kubectl apply -f manifests/deployment.yaml

Confirm the app is running in cluster:
> kubectl logs todo-dep-...

Forward ports:
> kubectl port-forward todo-dep-... 5000:80
