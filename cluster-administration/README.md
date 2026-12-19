# Cluster administration

Create namespace "project":
> kubectl apply -f ./namespace-project.yaml

Create namespace "exercises":
> kubectl apply -f ./namespace-exercises.yaml

For applying manifests for certain applications, use accordingly: \
[log-output application](../log_output/manifests/) \
[ping-pong application](../ping_pong/manifests/) \
[the project application (todo)](../the_project/manifests/) \
[todo-backend](../todo_backend/manifests/)

Check all resourses in all namespaces:
> kubectl get all --all-namespaces

Alternatively, use [kubens](https://github.com/ahmetb/kubectx) to list/change namespaces:
> kubens

---
***Note***

1. Different applications use different namespaces in cluster.
2. Remember to rebound persistent volume. For example, see [here](../log_output/README.md#might-be-useful).