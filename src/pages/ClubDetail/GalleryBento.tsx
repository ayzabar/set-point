export function GalleryBento() {
  return (
    <div className="grid grid-cols-4 grid-rows-2 gap-4 h-[500px]">
      <div className="col-span-3 row-span-2 rounded-xl overflow-hidden">
        <img
          className="w-full h-full object-cover"
          alt="Modern indoor tennis court with vibrant blue surface"
          src="https://lh3.googleusercontent.com/aida-public/AB6AXuAoydMdMkpb3vDvnALsZoRnyrVuRUoyzA-xx1yFz3FXHKu2-ikhN2Y92hhuJtcqtAFHXbq8ouqpGEr6mB7tq6q2hu7Y_eKmvMZpXuhuhSRpDGundBtm_CjVpwYSFUAUEIBc4_HZ3P_D2283Kn-abhGAy7PHnQVJyUibmeSr8mxjLPmwp6qZz2sGCQdCbiltjmzSSIrp2hSjhZSPyo0MLJEhoHMrFUauLKMbu5yWNZrcGZiOX8EAcFSMg5xCuC-9HHPSvbw0f20EmJiC"
        />
      </div>

      <div className="col-span-1 row-span-1 rounded-xl overflow-hidden">
        <img
          className="w-full h-full object-cover"
          alt="Tennis ball on green clay court"
          src="https://lh3.googleusercontent.com/aida-public/AB6AXuCBvazTKwKqvAtrppIMFDfrODvx5zdiwh8RX708Q1c2ZYkC1F7G9WOlVHGp9vN6g3s7QS9U4aYbQqqNjvjwfhR4Bcjpt-v4V46_znA3vO7BFaHJ393qi8apgZVzarH0v_LhVcNFIEA7e-dyhuqbW6uYUB8gp_ziPwyACqtyZ4_GVXepSEkYlPjAjZWTOZLwp928cYv1STG8EgLuodF243spkrinIT6dNSdmVhg4EzDuJHYEclk-mKuPJzOIloNFbvfckJV2p6Yx-H-6"
        />
      </div>

      <div className="col-span-1 row-span-1 rounded-xl overflow-hidden relative">
        <img
          className="w-full h-full object-cover"
          alt="Sports club lobby"
          src="https://lh3.googleusercontent.com/aida-public/AB6AXuDjMxjtCvNmoRHpY8i5gXzK_3QJyAopO7vK38BqLyZL7YrsQxlA90gp--8dfQL_X9kBwcWCCDJFozzmnb7Nlpxz-iiTXv5wCj1wJq1G_0lzlDwM-AWMCtZll8B4rq-2CZZCSQpoxexcqBtovH3yA4D6Vf_h-iDxrSpbFkM0TCyXYHIaiSuB1gnNp8_LuvkOJweqogTMJOX02LiIKDXfF08osKqtusGfWbga4mJaPXnw8viNcFhNPxBixnbHW4XPpWSsmXFxazfd_Yp9"
        />
        <div className="absolute inset-0 bg-black/40 flex items-center justify-center cursor-pointer">
          <span className="text-white font-bold">+12 Photos</span>
        </div>
      </div>
    </div>
  );
}
