(ns protocol-deployments.prf-attestation-bridge
  (:require [clojure.data.json :as json]
            [clojure.edn :as edn]
            [clojure.java.io :as io]
            [clojure.string :as str]
            [clojure.walk :as walk]
            [resolver-sim.evidence.attestation-bundle :as attestation-bundle]))

(defn- contained-file [root path]
  (let [root-file (.getCanonicalFile (io/file root))
        declared (io/file path)
        candidate (.getCanonicalFile (if (.isAbsolute declared) declared (io/file root-file path)))]
    (when (and (.startsWith (.toPath candidate) (.toPath root-file))
               (.isFile candidate))
      candidate)))

(defn- json-value [value]
  (walk/postwalk
   (fn [item]
     (cond
       (keyword? item) (if-let [namespace (namespace item)]
                         (str namespace "/" (name item))
                         (name item))
       (set? item) (vec (sort-by pr-str item))
       (map? item) (into {} (map (fn [[key nested]]
                                   [(if (keyword? key)
                                      (if-let [namespace (namespace key)]
                                        (str namespace "/" (name key))
                                        (name key))
                                      (str key))
                                    nested]) item))
       :else item))
   value))

(defn verify-bundle [bundle-path trusted-registry-hashes]
  (let [bundle (attestation-bundle/read-attestation-bundle bundle-path)
        report (attestation-bundle/verify-attestation-bundle
                bundle
                {:trusted-attestor-registry-hashes (set trusted-registry-hashes)})
        signature-check (some #(when (= :attestation-signature-valid (:check/id %)) %)
                              (:checks report))
        integrity-check (some #(when (= :attestation-integrity-valid (:check/id %)) %)
                              (:checks report))
        object-check (some #(when (= :object-integrity-valid (:check/id %)) %)
                           (:checks report))
        signature-status (into {}
                               (map (juxt :attestation/id :check/status))
                               (:attestations signature-check))
        integrity-status (into {}
                               (map (juxt :attestation/id :check/status))
                               (:attestations integrity-check))
        root (.getCanonicalPath (io/file bundle-path))
        attestations
        (->> (:bundle/objects bundle)
             (filter #(= :attestation-record (:object/kind %)))
             (keep (fn [object]
                     (when-let [file (contained-file root (:object/path object))]
                       (let [record (edn/read-string (slurp file))]
                         {:id (:attestation/id record)
                          :subjectHash (:attestation/subject-hash record)
                          :subjectKind (:attestation/subject-kind record)
                          :claimResult (:attestation/claim-result record)
                          :attestorId (:attestation/attestor-id record)
                          :signatureStatus (get signature-status (:attestation/id record))
                          :integrityStatus (get integrity-status (:attestation/id record))}))))
             (sort-by :id)
             vec)]
    {:bundleRoot (let [root (:bundle/root-hash bundle)]
                   (if (str/starts-with? root "sha256:") root (str "sha256:" root)))
     :bundleStatus (:bundle/status report)
     :verified (true? (:verified? report))
     :valid (true? (:valid? report))
     :registryTrusted (= :pass (:check/status (some #(when (= :attestor-registry-trusted (:check/id %)) %) (:checks report))))
     :manifestRootValid (= :pass (:check/status (some #(when (= :bundle-root-hash-valid (:check/id %)) %) (:checks report))))
     :objectIntegrity (mapv (fn [object]
                              {:objectHash (:object/hash object)
                               :status (:check/status object)
                               :reason (:reason object)})
                            (get-in object-check [:objects]))
     :attestations attestations
     :checks (mapv (fn [check]
                     {:id (:check/id check)
                      :status (:check/status check)
                      :reason (:reason check)})
                   (:checks report))}))

(defn verify-from-environment []
  (let [bundle-path (System/getenv "PRF_DQI_BUNDLE_PATH")
        trusted-hashes-json (System/getenv "PRF_DQI_TRUSTED_REGISTRY_HASHES")]
    (when-not (and bundle-path trusted-hashes-json)
      (throw (ex-info "Expected PRF_DQI_BUNDLE_PATH and PRF_DQI_TRUSTED_REGISTRY_HASHES" {})))
    (let [trusted-hashes (json/read-str trusted-hashes-json)
          result (verify-bundle bundle-path trusted-hashes)]
      (println (json/write-str (json-value result))))))

(defn -main [& _]
  (verify-from-environment))
